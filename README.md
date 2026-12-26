# NUAA 课程笔记与复习资料

南京航空航天大学本科课程的学习笔记、代码与期末复习资料。按课程集中维护，方便查阅和更新。

## 课程入口

| 课程 | 主要内容 | 快速访问 |
| --- | --- | --- |
| [计算机组成原理](computer-architecture/README.md) | MIPS、CPU 数据通路、流水线、Logisim 电路 | [笔记](computer-architecture/notes/) · [期末复习](computer-architecture/期末复习/) · [电路代码](computer-architecture/code/) |
| [数据库原理](databases/README.md) | SQL、关系代数、范式、事务与并发控制 | [笔记](databases/note/) · [期末复习](databases/期末复习/) · [SQL 代码](databases/code/) |
| [信息安全数学基础](infosec-math/README.md) | 群、环、域、数论与密码学基础 | [笔记](infosec-math/notes/) · [期末复习](infosec-math/期末复习/) · [习题](infosec-math/problems/) |
| [算法设计与分析](algorithms/README.md) | 分治、动态规划、贪心、回溯与 C++ 实现 | [笔记](algorithms/notes/) · [期末复习](algorithms/期末复习/) · [算法代码](algorithms/code/) |
| [软件工程原理与应用 I](software-engineering/README.md) | DFD、UML、PDL、基本路径测试、软件度量与配置管理 | [期末复习](software-engineering/期末复习/) · [专题练习](software-engineering/专题练习/) · [模拟卷](software-engineering/期末模拟卷/) · [课件](software-engineering/课件/) |
| [现代密码学](modern-cryptography/README.md) | 流密码、DES/AES、RSA/ECC、门限秘密共享、Hash/HMAC、数字签名、零知识证明与 MPC | [期末复习](modern-cryptography/01-复习重点与笔记/) · [专题练习](modern-cryptography/02-分章节专题练习/) · [模拟卷](modern-cryptography/03-综合模拟试卷/) · [LaTeX 源码](modern-cryptography/src/) |
| [马克思主义基本原理](marxism/README.md) | 马哲、政治经济学、科学社会主义考前速记、14 题几段式手册与 131 题单选练习库 | [期末复习](marxism/期末复习/) · [练习题库](marxism/练习题库/) · [LaTeX 源码](marxism/src/) |
| [高性能计算应用实践](hpc/README.md) | OpenMP/MPI/HIP-DCU 并行加速、LAMMPS/Abaqus/Fluent 仿真、AlexNet/DCU Roofline 与算子优化、大模型微调、HPCGame 2026 双赛道实践 | [实验报告](hpc/01-课程实验报告/) · [实测数据](hpc/02-实验数据与复现资料/) · [HPCGame 2026](hpc/03-HPCGame2026竞赛/) · [答辩 PPT](hpc/04-结课答辩PPT与讲稿/) |
| [离散数学](discrete-math/README.md) | 数理逻辑、集合关系与函数、图论、组合计数与递推、代数系统与格布尔代数全套讲义、模拟卷、往年真题与 23 集动效讲解视频 | [讲义与笔记](discrete-math/01-复习讲义与笔记/) · [专题练习](discrete-math/02-分章节专题练习/) · [模拟与真题](discrete-math/03-模拟卷与往年真题/) · [视频工程](discrete-math/video_studio/) |

## 实用工具 / Agent Skill

| 工具 | 说明 | 快速访问 |
| --- | --- | --- |
| [nuaa-course-subtitles](skills/nuaa-course-subtitles/README.md) | 飞天云课堂轻量 AI 字幕批量/增量提取（单脚本、仅依赖 `websockets`，支持 Chrome / Edge / Zen / Firefox 与可选登录态记忆） | [使用说明](skills/nuaa-course-subtitles/README.md) · [SKILL.md](skills/nuaa-course-subtitles/SKILL.md) · [脚本](skills/nuaa-course-subtitles/scripts/nuaa_subtitles.py) |

支持一键安装为 Agent Skill：

```bash
npx skills add https://github.com/jaluova/nuaa-course-notes --skill nuaa-course-subtitles --yes --global
```

## 目录

```text
nuaa-course-notes/
├── computer-architecture/   # 计算机组成原理
├── databases/              # 数据库原理
├── infosec-math/            # 信息安全数学基础
├── algorithms/              # 算法设计与分析
├── software-engineering/    # 软件工程原理与应用 I
├── modern-cryptography/     # 现代密码学
├── marxism/                 # 马克思主义基本原理
├── hpc/                     # 高性能计算应用实践
├── discrete-math/           # 离散数学（讲义、题库、真题与 23 集动效视频工程）
└── skills/
    └── nuaa-course-subtitles/  # 飞天云课堂轻量字幕提取 Skill
```

复习可以从各课程的「期末复习」目录开始，再按需查笔记、代码和原始资料。每门课保留原有目录结构与说明。

## 维护

后续课程资料统一在本仓库更新。旧仓库作为历史存档保留，新内容放入对应课程目录；笔记纠错和补充也按课程提交。

<details>
<summary>迁移来源与历史</summary>

2026-10-06 合并以下四个仓库，保留原文件及提交历史。

| 课程目录 | 原仓库 | 合并时的提交 |
| --- | --- | --- |
| `computer-architecture/` | [nuaa-cs-arch](https://github.com/jaluova/nuaa-cs-arch) | `4b7a954fe5f9c8393befc83a5ea094445192f15c` |
| `databases/` | [nuaa-db](https://github.com/jaluova/nuaa-db) | `006f2c3be69710cc19cebf415cfc27e179c5873a` |
| `infosec-math/` | [nuaa-infosec-math](https://github.com/jaluova/nuaa-infosec-math) | `7d8750ebabf84be915289512118df1cc5e40dfd4` |
| `algorithms/` | [nuaa-algorithm](https://github.com/jaluova/nuaa-algorithm) | `0c3a8a9ce45e8358d276c518728c4c74896aa3f5` |

</details>
