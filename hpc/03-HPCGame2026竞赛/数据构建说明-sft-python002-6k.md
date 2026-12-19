# Python 训练数据与重建说明

候选：sft-python002-6k。来源为原始人类 CodeSearchNet Python 代码及文档。teacher_model=null，model_generated_answers=false；没有教师模型名称/版本或生成 prompt，因为未使用模型生成训练答案。

## 固定来源与许可

- 项目版本：[CodeSearchNet 106e827405c968597da938f6b373d30183918869](https://github.com/github/CodeSearchNet/tree/106e827405c968597da938f6b373d30183918869)。
- 原始发布路径：[CodeSearchNet v2 Python ZIP](https://s3.amazonaws.com/code-search-net/CodeSearchNet/v2/python.zip)。
- 发布者存档：[Zenodo 7908468](https://zenodo.org/records/7908468)。
- 固定备用源：[Hub 固定版本 Python ZIP](https://huggingface.co/datasets/code-search-net/code_search_net/resolve/fdc6a9e39575768c27eb8a2a5f702bf846eb4759/data/python.zip)。

原始 ZIP 为 940909997 字节，SHA256=7223c6460bebfa85697b586da91e47bc5d64790a4d60bba5917106458ab6b40e，MD5=07b49dd01fbac894fbdae22da6462e4f。内含 python_licenses.pkl 的 SHA256=404333e78827bd1743073251c65333239e625820d917bbcaf821dd0fd4433897。

逐仓库原文许可保存在 licenses-used.json，逐条 source 保留 repo、固定提交 URL、partition、language、识别的 license、原代码及归一化代码 SHA256。仅接受可识别的 MIT、Apache-2.0、BSD-2-Clause、BSD-3-Clause、ISC；未知许可、GPL/LGPL 或来源/质量不合规则的记录排除。不把数据集工具的 MIT 许可当作所有上游代码许可。

## 文件与实际数量

| 文件 | 条数/用途 |
| --- | --- |
| train.jsonl | 准备训练 6000 条 |
| valid.jsonl | 准备验证 100 条，与第一版准备验证文件相同 |
| train-used.jsonl | 实际用于训练 5754 条 |
| valid-used.jsonl | 实际用于验证 92 条 |
| manifest.json | 准备统计、来源、许可来源、输出文件摘要 |
| training-selection.json | 长度筛选与实际使用文件摘要 |
| licenses-used.json | 实际涉及仓库的原文许可 |

原始扫描 457461 条，非 train/valid 分区排除 22176 条，许可/来源/质量规则排除 422511 条；剩余候选再按代码哈希确定性选取训练上限 6000、验证上限 100。保留原 train/valid 分区；若仓库跨分区则终止，按归一化代码哈希去重。Python 只接受单一独立函数，排除 self/cls、装饰器、未知全局依赖及空实现；静态过滤不等于逐条功能正确性证明。

由指定 Base 分词器与保存的 chat_template.jinja 编码，最大完整序列 1536 token、最大回答 480 token。整条丢弃超长记录，训练排除 246 条、验证排除 8 条，不截断代码。验证集不参与梯度更新。JavaScript/Java/Go 等没有用于本候选。官方练习、自编诊断、生成答案和手工纠错均不加入本数据。

## 提示和答案构造

用户消息格式如下，占位内容取自原始人类样本：

```text
Implement this python function.
Signature: {原函数签名}
Requirement:
{原始 docstring}
Return one complete code block. Keep the implementation concise.
```

助手消息为原人类实现经去缩进后置于一个 python Markdown 围栏中；未改写成模型生成解。对话采用 train/chat_template.jinja 的 im_start / im_end 文本模板，训练损失只覆盖助手回答。各条 source 用于追溯和审计，不是模型回答。

## SHA256

```text
train.jsonl       fe093beff47d381972688b68b9040fda5c9b88885657e2cc53d82fcba4afe930
valid.jsonl       9141b56ce892b7294bac22866c0245751dc2044c794b04c89453c451d4d1f22d
train-used.jsonl  24f5c9206521e722f779d5efddbefe06de459c4a49452fe741ebcc7ef2119798
valid-used.jsonl  6a6ea0245767c0c4f85911d4f21eb608e9647ad13d0ce64c1d8c60fa674f54af
```

## 从原始数据重建

提交中已保留上述准备及实际使用数据；重建为另行复现选项，仅在学校指定单卡镜像内进行。使用根 README 中按契约复制的干净 code/，在全新 raw-python/ 目录只下载 Python，避免读入后来增加的其他语言 ZIP：

```sh
python3 "$repro_root/code/download_data.py" \
  --output "$repro_root/raw-python" --languages python --prefer-source hub
python3 -u "$repro_root/code/prepare_data.py" \
  --raw "$repro_root/raw-python" --output "$repro_root/prepared-python" \
  --limit-per-language 6000 --valid-per-language 100
sha256sum "$repro_root/prepared-python/train.jsonl" \
  "$repro_root/prepared-python/valid.jsonl"
```

期望训练与验证内容摘要等于上表。重新下载可能改变下载耗时、断点字节数、完成源等来源记录字段，不应把这些元数据变化误认为数据内容变化。要重现实际使用子集，将根 README 训练命令的 --data 改为新 prepared-python/；同一指定分词器、模板和长度参数会写出 train-used.jsonl、valid-used.jsonl 及筛选统计，需与上表核对。重建和训练不在个人电脑进行。
