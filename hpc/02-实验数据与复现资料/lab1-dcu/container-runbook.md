# 容器运行手册（实验一 · 基于 DCU 的并行计算加速）

本机（M1 Mac）已经把串行 / OpenMP / MPI / 混合四个版本跑通并拿到真实数据；
**只有 DCU 那部分必须上平台**——本机没有 DCU 硬件，也没有 hipcc/dtk。
所以你现在要做的事只有一件：**把 `code/paste-all.sh` 粘进平台容器的终端，跑一条命令，把输出贴回来。**

---

## 0. 先明确：这一步大概花你 10~15 分钟

| 步骤 | 你要做的 | 预计耗时 |
|---|---|---|
| 1 | 登录 `https://hpcai.nuaa.edu.cn/`，创建训练作业（按下面参数填） | 3 分钟 |
| 2 | 提交 → 进容器 → 输入 `bash` | 2 分钟 |
| 3 | 上传 `lab1-dcu-upload.tar.gz` 到平台，在容器里解压（或改用终端粘贴 paste-all.sh） | 1 分钟 |
| 4 | 粘一条编译命令，再粘一条跑矩阵的命令 | 1 分钟（跑完 2~5 分钟） |
| 5 | `cat result.txt` 把输出贴回对话 | 1 分钟 |

---

## 1. 平台侧操作（照实验大纲 PDF 的七步）

1. 打开 `https://hpcai.nuaa.edu.cn/`，账号 = 学号，口令 = `2026nuaa_hpccourse`
2. 进入智算平台 → **创建训练作业**
3. 编辑环境信息 / 资源配置，按下面填：

| 字段 | 填什么 |
|---|---|
| 加速卡数 | 1 |
| 镜像（公共镜像） | `K100_2.71-ubuntu22.04-dtk26.04-py310: v1.0` |
| 运行命令 | 填 `vim` —— 目的是让容器**不退出**，卡在那儿等你 |
| 时长 | **建议调到 2~4 小时**（模板截图里默认 1 小时，跑完整个规模矩阵更从容） |
| 挂载点 | 有就挂上（挂载目录里的文件在作业结束后还在，下次不用重新粘贴代码） |

4. 点**提交**创建作业
5. 自动跳转作业页面 → 点**详情** → 点**进入容器**
6. 在打开的终端里输入 `bash` 回车，进入命令行

---

## 2. 进容器后，先花 10 秒探一下环境

```bash
uname -m; nproc; free -g | head -2
for t in hipcc gcc g++ cc make mpicc mpirun python3; do printf "%-8s %s\n" "$t" "$(command -v $t || echo MISSING)"; done
hipcc --version | head -3
hy-smi 2>/dev/null | head -15 || rocm-smi 2>/dev/null | head -15
```

- `x86_64` 说明 CPU 实验也能在这台机器上跑（和 DCU 同机对比最有说服力，报告就用这套数据）。
- `hipcc` 一定要有；`mpicc` 有就顺带跑 MPI，没有就跳过（本机已有 MPI 数据兜底）。
- `hy-smi` 的输出（卡型号、显存）**截个图或贴回来**，这是报告里"实验环境"那节的证据。

---

## 3. 把代码弄进容器（两种方式，选一种）

### 方式 A：上传压缩包（推荐）

在本机上传这两个文件里的**任意一个**（内容完全一样，平台认哪种格式就用哪种）：

```
~/Downloads/lab1-dcu-upload.tar.gz     ← 优先，Linux 容器一定有 tar
~/Downloads/lab1-dcu-upload.zip        ← 平台/U I 只收 zip 时用
```

包里是 `lab1-dcu/code/`（5 个源程序 + Makefile + run_matrix.sh + paste-all.sh）
和 `lab1-dcu/container-runbook.md`，共 18 KB。

传完后在容器里找到它并解压：

```bash
# 1) 先找文件落在哪（上传目录各个平台不一样，可能在 ~ 也可能在挂载点下面）
find / -name 'lab1-dcu-upload.*' 2>/dev/null | head

# 2) 解压（tar 一定有；zip 若没有 unzip，用 python3 兜底）
cd ~ && tar xzf /找到的路径/lab1-dcu-upload.tar.gz
# 或者
cd ~ && unzip -o /找到的路径/lab1-dcu-upload.zip
# 或者（python 镜像一定有 python3）
cd ~ && python3 -m zipfile -e /找到的路径/lab1-dcu-upload.zip .

cd ~/lab1-dcu/code && ls -l
```

如果上传的目录被挂载到别处（PDF 截图里容器路径形如 `/fs0/AI/...`），
就直接在那个挂载目录里解压，编译运行都不受影响。

### 方式 B：终端粘贴（上传不成功时用）

在本机打开 `~/teacher/hpc/lab1-dcu/code/paste-all.sh`，**全选复制**，
粘到容器终端里回车。它会 `mkdir -p ~/lab1` 并把 7 个文件写进去，最后 `ls -l` 给你看结果。

> 有的 Web 终端对多行粘贴不友好（每行都立刻执行）。这段文件内容本身是
> `cat > 文件名 <<'ZCODE_EOF_9527' ... ZCODE_EOF_9527` 结构，换行会被 shell 正确吞掉，不会中途执行。

---

## 4. 编译（前三条就是老师 PPT 上给的原命令）

```bash
cd ~/lab1-dcu/code          # 方式 A 解压出来的位置；用方式 B 粘贴的话是 cd ~/lab1
g++ -O3 cpu_serial_sum.cpp -o cpu_serial_sum
g++ -O3 cpu_openmp_sum.cpp -o cpu_openmp_sum -fopenmp
mpicc -O2 mpi_sum.c -o mpi_sum                  # 没装 mpicc 就跳过，见 §7
gcc -O3 cpu_serial_sum.cpp -o cpu_serial_sum -lstdc++   # 若上面 g++ 不存在时的替代
hipcc dcu_sum.cu -O3 -o dcu_sum                 # ★ 老师给的命令，就是这一条
```

或者一步到位（有 make 的话）：

```bash
make local mpi dcu
```

**先单独验一下 DCU 程序能不能跑**（这一步最容易出问题，早发现早好）：

```bash
./dcu_sum 1000000 5
```

正常应该看到类似：

```
# dcu_sum  设备[0]: <卡的名字> | 显存 xx.xx GB | 计算单元 N | warp 64 | arch gfx...
# 归约趟数=2 首趟block数=1954 结果=500000500000 理论值=500000500000 OK
dcu_kernel,1000000,256,...
dcu_e2e,1000000,256,...
dcu_h2d,1000000,256,...
```

如果报编译错误或 `hipGetDeviceCount=0`，**直接把报错整段贴回对话**，我改完再给你——
`dcu_sum.cu` 是本机唯一没能编译验证过的文件（本机没 hipcc），第一次上真机有可能要微调。

---

## 5. 跑完整规模矩阵

```bash
NS="10000 100000 1000000 10000000 100000000" REPS=20 bash run_matrix.sh | tee result.txt
```

- 规模小/中/大按老师要求取了 `1e4 / 1e5 / 1e6`，另外加了 `1e7 / 1e8`——
  **大规模才是 DCU 的主场**，只有三档小规模的话结论会很难看（小 N 时传输开销占绝对优势）。
- 想先快跑一遍看通不通：`NS="1000000" REPS=5 bash run_matrix.sh`
- 机器核少的话脚本会自动把线程数/进程数列表裁到 `nproc` 以内。
- 以 root 跑时脚本会自动给 mpirun 加 `--allow-run-as-root`（OpenMPI 默认拒绝 root）。

---

## 6. 贴回什么

```bash
cat result.txt
```

把整段输出贴回对话（大约 60~100 行，含 `#` 开头的说明行和 CSV 行）。
我会据此：填老师要求的性能对比表 → 画时间/加速比曲线 → 写结果分析 → 套模板生成 docx。

顺手也贴一下这两条的输出（写报告"实验环境"用）：

```bash
hipcc --version | head -2; hy-smi | head -12; nproc; lscpu | grep -m1 'Model name'
```

---

## 7. 兜底：容器里没有 mpicc 怎么办

不影响交作业——老师明确写了 CPU 实验环境"x86_64，软件自行选择安装"。
MPI 那一列用本机已跑出的真实数据（`results/local_mac.csv`），报告里注明
"MPI 部分在本机 macOS（MPICH 5.0.1）上完成，DCU 与其余部分在平台容器内完成"即可。
DCU 那一列和串行/OpenMP 的容器数据仍然是同一台机器上测的，可比性最强的部分不受影响。

---

## 8. 已在本机完成、不需要你操心的部分

| 内容 | 状态 |
|---|---|
| 5 个程序（串行 / OpenMP / MPI / 混合 / HIP） | 已写完，前 4 个本机编译运行并通过 `N(N+1)/2` 精确校验 |
| `Makefile` + `run_matrix.sh`（自动放大重复次数压噪声、自动裁线程数） | 已写完并本机跑通 |
| 本机真实数据 `results/local_mac.csv`（N=1e4~1e7，串行/OpenMP 1·2·4·8 线程、MPI 1·2·4 进程、混合） | 已产出 |
| 画图脚本 `figures/make_figs.py` | 已写完，图已出 |
| 融合平台操作步骤（本文件） | 完成 |
| 报告正文 + 套模板 docx | 等你的容器数据，之后我做完 |
