# 离散数学

南京航空航天大学《离散数学》本科期末复习资料与动效讲解视频工程合集，包含**全书 5 大模块系统讲义、章节 Markdown 笔记、8 套分章节专题练习、3 套全真模拟卷、2 套往年期末真题重排、23 集 Remotion 动效讲解视频源码及全套视频自测题答案汇编**（全部文档均附 XeLaTeX 源码）。

> **说明**：本目录仅包含个人原创整理的复习笔记、自编讲义与模拟题、LaTeX 源码及动效视频工程源码，不包含版权教材电子书、教师原版课件或课堂录音字幕。23 集已渲染好的 MP4 成品视频（约 1.3 GB）托管于本仓库 [Release `discrete-math-v1.0`](https://github.com/jaluova/nuaa-course-notes/releases/tag/discrete-math-v1.0)。

## 目录结构

```text
discrete-math/
├── README.md                              # 本说明与全套资料导航
├── .gitignore                             # 忽略密钥、音视频大文件与编译缓存
├── 01-复习讲义与笔记/
│   ├── 复习总览.md                         # 课程模块导航与重点速览
│   ├── 课堂考情与范围梳理.md                # 考点分布与考前范围梳理
│   ├── notes/                             # 5 份章节 Markdown 复习笔记
│   └── pdf/                               # 6 份 XeLaTeX 编译好的复习讲义 PDF
├── 02-分章节专题练习/                      # 8 套专题练习 PDF（题目版 + 答案版）
├── 03-模拟卷与往年真题/
│   ├── 模拟卷/                             # 模拟卷 A / B / C（题目版 + 答案版）
│   └── 往年真题/                           # 2022-2023 / 2023-2024 期末卷重排（题目版 + 答案版）
├── 04-视频自测答案/                        # 全部视频自测题答案汇编 PDF + 逐集 Markdown 答案
├── src/                                   # 全部讲义、练习、模拟卷与真题的 XeLaTeX 源码
└── video_studio/                          # 23 集离散数学动效讲解视频 Remotion 源码与脚本
```

---

## 一、复习讲义与笔记

| 文档 | 内容简介 | 在线查看 | LaTeX 源码 |
| :--- | :--- | :---: | :---: |
| **复习总览 & 考情梳理** | 全书复习路线与高频考点分布（Markdown 直读） | [总览](./01-复习讲义与笔记/复习总览.md) · [考情](./01-复习讲义与笔记/课堂考情与范围梳理.md) | — |
| **01 数理逻辑复习讲义** | 命题逻辑、主范式、推理规则、一阶逻辑与前束范式 | [PDF](./01-复习讲义与笔记/pdf/01-数理逻辑复习讲义.pdf) | [TeX](./src/讲义/01-数理逻辑复习讲义.tex) |
| **数理逻辑全知识点精讲与分类题解大全** | 数理逻辑完整体系精讲与大题分类详解 | [PDF](./01-复习讲义与笔记/pdf/数理逻辑全知识点精讲与分类题解大全.pdf) | [TeX](./src/讲义/数理逻辑全知识点精讲与分类题解大全.tex) |
| **02 集合、关系与函数复习讲义** | 集合演算、关系矩阵与闭包、等价关系、偏序/哈斯图、函数与基数 | [PDF](./01-复习讲义与笔记/pdf/02-集合关系与函数复习讲义.pdf) | [TeX](./src/讲义/02-集合关系与函数复习讲义.tex) |
| **03 图论复习讲义** | 图的基本概念、Dijkstra、树/MST/Huffman、欧拉/哈密顿/二部/平面图与着色 | [PDF](./01-复习讲义与笔记/pdf/03-图论复习讲义.pdf) | [TeX](./src/讲义/03-图论复习讲义.tex) |
| **04 组合计数与递推方程复习讲义** | 加乘原理、排列组合、多重集、常系数齐次/非齐次线性递推方程 | [PDF](./01-复习讲义与笔记/pdf/04-组合计数与递推方程复习讲义.pdf) | [TeX](./src/讲义/04-组合计数与递推方程复习讲义.tex) |
| **05 代数系统与格、布尔代数复习讲义** | 半群/独异点/群/环/域、子群与同态、格与布尔代数证明 | [PDF](./01-复习讲义与笔记/pdf/05-代数系统与格布尔代数复习讲义.pdf) | [TeX](./src/讲义/05-代数系统与格布尔代数复习讲义.tex) |
| **章节 Markdown 笔记** | 第 8 章函数、第 9–11 章图论与树、第 12–13 章组合数学 | [notes/](./01-复习讲义与笔记/notes/) | — |

---

## 二、分章节专题练习（题目版 + 答案版）

| 专题模块 | 题目版 | 答案版 | LaTeX 源码 |
| :--- | :---: | :---: | :---: |
| **01 数理逻辑专项练习** | [题目](./02-分章节专题练习/01-数理逻辑专项练习-题目版.pdf) | [答案](./02-分章节专题练习/01-数理逻辑专项练习-答案版.pdf) | [题](./src/专题练习/01-数理逻辑专项练习-题目版.tex) / [答](./src/专题练习/01-数理逻辑专项练习-答案版.tex) |
| **02 集合关系与函数专项练习** | [题目](./02-分章节专题练习/02-集合关系与函数专项练习-题目版.pdf) | [答案](./02-分章节专题练习/02-集合关系与函数专项练习-答案版.pdf) | [题](./src/专题练习/02-集合关系与函数专项练习-题目版.tex) / [答](./src/专题练习/02-集合关系与函数专项练习-答案版.tex) |
| **03 图论专项练习** | [题目](./02-分章节专题练习/03-图论专项练习-题目版.pdf) | [答案](./02-分章节专题练习/03-图论专项练习-答案版.pdf) | [题](./src/专题练习/03-图论专项练习-题目版.tex) / [答](./src/专题练习/03-图论专项练习-答案版.tex) |
| **04 组合计数与递推方程专项练习** | [题目](./02-分章节专题练习/04-组合计数与递推方程专项练习-题目版.pdf) | [答案](./02-分章节专题练习/04-组合计数与递推方程专项练习-答案版.pdf) | [题](./src/专题练习/04-组合计数与递推方程专项练习-题目版.tex) / [答](./src/专题练习/04-组合计数与递推方程专项练习-答案版.tex) |
| **05 代数系统与格布尔代数专项练习** | [题目](./02-分章节专题练习/05-代数系统与格布尔代数专项练习-题目版.pdf) | [答案](./02-分章节专题练习/05-代数系统与格布尔代数专项练习-答案版.pdf) | [题](./src/专题练习/05-代数系统与格布尔代数专项练习-题目版.tex) / [答](./src/专题练习/05-代数系统与格布尔代数专项练习-答案版.tex) |
| **补充练习：等价关系与偏序集查漏补缺** | [题目](./02-分章节专题练习/补充练习-等价关系与偏序集查漏补缺-题目版.pdf) | [答案](./02-分章节专题练习/补充练习-等价关系与偏序集查漏补缺-答案版.pdf) | [题](./src/专题练习/补充练习-等价关系与偏序集查漏补缺-题目版.tex) / [答](./src/专题练习/补充练习-等价关系与偏序集查漏补缺-答案版.tex) |
| **补充练习：二部图与匹配专题巩固** | [题目](./02-分章节专题练习/补充练习-二部图与匹配专题巩固-题目版.pdf) | [答案](./02-分章节专题练习/补充练习-二部图与匹配专题巩固-答案版.pdf) | [题](./src/专题练习/补充练习-二部图与匹配专题巩固-题目版.tex) / [答](./src/专题练习/补充练习-二部图与匹配专题巩固-答案版.tex) |
| **补充练习：格与布尔代数专题巩固** | [题目](./02-分章节专题练习/补充练习-格与布尔代数专题巩固-题目版.pdf) | [答案](./02-分章节专题练习/补充练习-格与布尔代数专题巩固-答案版.pdf) | [题](./src/专题练习/补充练习-格与布尔代数专题巩固-题目版.tex) / [答](./src/专题练习/补充练习-格与布尔代数专题巩固-答案版.tex) |

---

## 三、模拟卷与往年真题

| 试卷 | 题目版 | 答案版 | LaTeX 源码 |
| :--- | :---: | :---: | :---: |
| **模拟卷 A** | [题目](./03-模拟卷与往年真题/模拟卷/模拟卷A-题目版.pdf) | [答案](./03-模拟卷与往年真题/模拟卷/模拟卷A-答案版.pdf) | [题](./src/模拟卷/模拟卷A-题目版.tex) / [答](./src/模拟卷/模拟卷A-答案版.tex) |
| **模拟卷 B** | [题目](./03-模拟卷与往年真题/模拟卷/模拟卷B-题目版.pdf) | [答案](./03-模拟卷与往年真题/模拟卷/模拟卷B-答案版.pdf) | [题](./src/模拟卷/模拟卷B-题目版.tex) / [答](./src/模拟卷/模拟卷B-答案版.tex) |
| **模拟卷 C** | [题目](./03-模拟卷与往年真题/模拟卷/模拟卷C-题目版.pdf) | [答案](./03-模拟卷与往年真题/模拟卷/模拟卷C-答案版.pdf) | [题](./src/模拟卷/模拟卷C-题目版.tex) / [答](./src/模拟卷/模拟卷C-答案版.tex) |
| **2022–2023 第一学期期末试卷（重排）** | [题目](./03-模拟卷与往年真题/往年真题/2022-2023第一学期期末试卷-题目版.pdf) | [答案](./03-模拟卷与往年真题/往年真题/2022-2023第一学期期末试卷-答案版.pdf) | [题](./src/往年真题/2022-2023第一学期期末试卷-题目版.tex) / [答](./src/往年真题/2022-2023第一学期期末试卷-答案版.tex) |
| **2023–2024 第一学期期末试卷（重排）** | [题目](./03-模拟卷与往年真题/往年真题/2023-2024第一学期期末试卷-题目版.pdf) | [答案](./03-模拟卷与往年真题/往年真题/2023-2024第一学期期末试卷-答案版.pdf) | [题](./src/往年真题/2023-2024第一学期期末试卷-题目版.tex) / [答](./src/往年真题/2023-2024第一学期期末试卷-答案版.tex) |

---

## 四、23 集离散数学动效讲解视频 & 自测答案

配套使用 Remotion + React + KaTeX 制作的 23 集考前精讲动效视频：

- **视频自测题答案汇编**：[离散数学-全部22集视频自测题答案汇编.pdf](./04-视频自测答案/离散数学-全部22集视频自测题答案汇编.pdf) · [EP03B 自测解析.pdf](./04-视频自测答案/EP03B_自测解析.pdf) · [逐集 Markdown 答案](./04-视频自测答案/comment_answers/)
- **视频源码工程**：见 [video_studio/](./video_studio/)（包含 23 集 TSX 动效源码、数学自动验证脚本、配音/混音脚本及 Colab 云渲染脚本；如需重新生成 TTS 配音，可复制 `video_studio/.env.example` 为 `.env` 并填入自己的 API Key）。
- **成品 MP4 视频下载**（托管于 GitHub Release `discrete-math-v1.0`）：

| 集数 | 主题 | 视频下载 |
| :---: | :--- | :---: |
| EP01 | 主析取/主合取范式（Principal Normal Forms） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep01_principal_normal_forms.mp4) |
| EP02 | 命题逻辑推理（Propositional Inference） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep02_propositional_inference.mp4) |
| EP03 | 一阶逻辑与前束范式（First-Order Logic & Prenex） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep03_first_order_prenex.mp4) |
| EP03B | 量词专题补强（Quantifiers） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep03b_quantifiers.mp4) |
| EP04 | 关系与哈斯图（Relations & Hasse Diagrams） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep04_relations_hasse.mp4) |
| EP05 | 图论与 Dijkstra 最短路（Graph & Dijkstra） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep05_graph_dijkstra.mp4) |
| EP06 | 树、最小生成树与 Huffman 编码（Tree, MST & Huffman） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep06_tree_mst_huffman.mp4) |
| EP07 | 几种特殊的图（Special Graphs） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep07_special_graphs.mp4) |
| EP08 | 递推方程求解（Recurrence Relations） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep08_recurrence.mp4) |
| EP09 | 格与布尔代数（Lattice & Boolean Algebra） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep09_lattice_boolean.mp4) |
| EP09B | 番外：如何判定一个偏序集是不是格（Is It a Lattice?） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep09b_is_it_a_lattice.mp4) |
| EP10 | 代数系统与群（Algebraic Systems & Groups） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep10_algebra_groups.mp4) |
| EP11 | 格与布尔代数证明专题（Lattice & Boolean Proofs） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep11_lattice_boolean_proofs.mp4) |
| EP12 | 二部图与匹配（Bipartite Graphs & Matching） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep12_bipartite_matching.mp4) |
| EP13 | 环、域与左复合群（Rings, Fields & Left Composition Group） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep13_rings_fields_left_comp_group.mp4) |
| EP14 | 等价关系矩阵与计数（Equivalence Matrix & Counting） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep14_equivalence_matrix_counting.mp4) |
| EP15 | 容斥原理与集合证明（Inclusion-Exclusion & Set Proofs） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep15_inclusion_exclusion_set_proofs.mp4) |
| EP16 | 一阶逻辑反例与归谬证明（FOL Counterexample & Reductio） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep16_fol_counterexample_reductio.mp4) |
| EP17 | 关系矩阵与闭包运算（Relation Matrix & Closures） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep17_relation_matrix_closures.mp4) |
| EP18 | 基数、双射与可数集（Cardinality, Bijection & Countable Sets） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep18_cardinality_bijection_countable.mp4) |
| EP19 | 表达式树、对偶图与着色（Expression Tree, Dual & Coloring） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep19_expr_tree_dual_coloring.mp4) |
| EP20 | 隔板法、铺砖与非线性递推（Stars & Bars, Tiling & Nonlinear Recurrence） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep20_stars_bars_tiling_nonlinear_rec.mp4) |
| EP21 | 子群、元素的阶与同态（Subgroups, Order & Homomorphism） | [MP4](https://github.com/jaluova/nuaa-course-notes/releases/download/discrete-math-v1.0/lisan_ep21_subgroups_order_homomorphism.mp4) |
