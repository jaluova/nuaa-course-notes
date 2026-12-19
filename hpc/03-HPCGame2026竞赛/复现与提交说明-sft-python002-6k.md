# AI 赛道提交物使用说明

参赛账号：<已脱敏>。候选：sft-python002-6k，BF16 完整合并权重。材料整理日期：2026-10-12。

本说明随 model/、train/、data/ 和 report.pdf 一起使用。当前学校开发 run 为 /workspace/runs/sft-python002-6k，正式 AI 目录按比赛要求为 /fs0/AI/<student_id>/HPCGAME/03。目录整理和网页提交须分别确认。

## 目录

| 路径 | 内容 |
| --- | --- |
| model/ | 完整模型配置、5 个 safetensors 分片、索引、分词器、生成配置及 chat_template.jinja；LoRA 已合并 |
| train/ | 训练、数据处理、合并与审计源码快照，run_contract.json、environment.json、train_log.txt、merge_manifest.json、submission-audit.json，最终适配器与两个中间检查点 |
| data/ | 6000/100 条准备数据、5754/92 条实际使用数据、来源及许可清单、training-selection.json 和数据说明 |
| report.pdf | 模型优化设计报告 |
| README.md | 本说明 |

model/ 中不放训练脚本、测试代码或训练依赖清单。本候选推理使用指定镜像预装环境，无新增 model/requirements.txt。

## 学校环境与加载

使用指定单卡 K100_AI、镜像 k100_qwen3.5_vllm_0.18.1:v0.18.1。已验证核心版本为 torch 2.10.0+das.opt1.dtk2604.2606161421.g91a580、transformers 5.5.0、vLLM 0.18.1+das.dtk2604.torch2100.2606041655.ge5a62f。不要替换核心组件。

在提交物根目录启动，官方脚本位于材料包之外；开发作业中路径如下：

```sh
submission_root=$(pwd -P)
cd /workspace/official/ai
MODEL_PATH="$submission_root/model" bash start_server.sh
```

待出现 Application startup complete，在同一作业另一个终端执行：

```sh
cd /workspace/official/ai
MODEL_PATH=/workspace/runs/sft-python002-6k/model python3 check_service.py
```

若已改放到正式目录，检查时将 MODEL_PATH 指向该目录的 model/。只指定 MODEL_PATH，使用主办方原样脚本的 codegen、单卡、0.8 显存利用率、4096 上下文和其他锁定参数。

## 实验与完整性证据

最终训练使用 5754 条、验证 92 条，1 epoch、梯度累积 16、共 360 步；LoRA rank=32、alpha=64、学习率 1e-4、BF16，详细参数和源码摘要见 train/run_contract.json。最终 validation loss 为 0.40990147521425246，end 事件计时 5628.737737149 秒。

合并结构审计确认 738 项张量、5 个分片、两个中间检查点和 15 项原始 Base MTP 张量保留。最终适配器 SHA256：8efef7ff17cc693da9d6fc66a4800b71a4fbc3c08f968351ecfc67bc2f527afd。2026-10-12 学校端独立对照 merge_manifest.json，适配器及 11 个模型文件全部返回 OK。

服务检查 3/3 请求通过。本地结果分别为：

| 题集 | 代码测试通过 | 吞吐中位数 output tokens/s | TTFT 中位数 s | 本地参考 /60 |
| --- | ---: | ---: | ---: | ---: |
| 官方内置 5 道练习 | 5/5 | 131.52 | 0.125 | 50.52 |
| 冻结 30 道自编诊断 | 27/30 | 175.93 | 0.098 | 49.67 |

两组独立统计，均由原样 self_eval.py 测得，temperature=0、max_tokens=512、5 并发、3 轮性能中位数。自评题集与规模不同于正式测量；以上不代表正式成绩、排名或隐藏题通过率。三个剩余诊断失败分别涉及缺失键与 None、低效整数平方根算法及原地修改输入。未据评测答案继续定向训练。

量化小矩阵探测未验证可用路径，本候选保持 BF16；未声称取得量化收益。

## 数据及从指定 Base 复现

真实数据、模型计算与生成代码执行均在学校指定单卡环境进行。data/README.md 给出人类 CodeSearchNet Python 来源、提示模板、许可与完整哈希。未使用教师模型答案、外部模型权重、测试答案或 Codex 生成答案作为训练数据。

复现使用提交的准备数据即可，无需重新下载。下面命令只用于另行复现，不用于本次材料安装；会重新训练和合并，应单独预留作业时间，并先停止同卡推理服务。

在提交物根目录执行，将源码按保存契约复制到全新干净目录，避免把既有 train_log.txt 当作训练输入源码一起复制：

```sh
submission_root=$(pwd -P)
repro_root="/workspace/reproduce-sft-python002-6k-$(date +%Y%m%d-%H%M%S)"
test ! -e "$repro_root"
mkdir -p "$repro_root/code"
python3 - "$submission_root" "$repro_root/code" <<'PY'
import hashlib, json, shutil, sys
from pathlib import Path
source = Path(sys.argv[1]) / 'train'
target = Path(sys.argv[2])
contract = json.loads((source / 'run_contract.json').read_text())
for name, digest in contract['source_sha256'].items():
    path = source / name
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise SystemExit('Source hash mismatch: ' + name)
    shutil.copy2(path, target / name)
PY
test -r "$SCOW_AI_MODEL_PATH/config.json"
python3 "$repro_root/code/install_deps.py"
python3 -u "$repro_root/code/train.py" \
  --data "$submission_root/data" --output "$repro_root/run" \
  --rank 32 --alpha 64 --learning-rate 0.0001 \
  --gradient-accumulation 16 --epochs 1 --dtype bfloat16 \
  --max-sequence 1536 --max-answer 480 --seed 20261010
python3 -u "$repro_root/code/merge.py" --run "$repro_root/run"
python3 -u "$repro_root/code/audit_model.py" --run "$repro_root/run"
```

以上公共模型挂载变量 SCOW_AI_MODEL_PATH 应由平台提供，须指向主办方完整 Qwen3.5-4B-Base。原训练配置摘要为 ddc63e1c717afa86c865bb5e01313d89d72bb53b97ad4a8a03ba8510c0621670。训练安装器锁定镜像 torch/transformers/vLLM，仅安装训练辅助依赖；该依赖表不用于推理目录。复现后应另行按原样官方脚本检查服务与自评，固定 seed 不作为跨作业逐字节权重一致的保证。

## 工具使用披露

Codex 辅助编写处理、训练、合并、审计、诊断与材料；真实训练答案来自原始人类代码。诊断题在首次测试前冻结，未加入训练。本机仅做源码、日志、JSON/哈希、合成夹具与文档检查；实际模型及真实数据计算均在学校环境完成。
