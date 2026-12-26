# EP17《关系矩阵左复合、五大性质与复合闭包》· 评论区置顶答案

---

## 一、置顶评论直接粘贴版（纯文本，无任何 Markdown 符号，可直接复制发小红书 / B站）

【EP17 自测 3 题答案核对】

第 1 题（10 秒热身）
答案：既不是自反关系，也不是反自反关系。
理由：
① 自反要求主对角线全为 1，但第 2 个对角元是 0（缺 ⟨2,2⟩），故不自反；
② 反自反要求主对角线全为 0，但第 1、3 个对角元是 1（含 ⟨1,1⟩、⟨3,3⟩），故也不反自反。
提醒：不自反 ≠ 反自反，对角线有 1 有 0 时两条全否！

第 2 题（左复合方向检验）
答案：R ∘ S = {⟨1,3⟩}，S ∘ R = ∅（空集）。
过程：
① 牢记左复合铁律「先走左，再走右」；
② 求 R ∘ S：先走 R 得 1 → 2，再走 S 得 2 → 3，拼成 ⟨1,3⟩；
③ 求 S ∘ R：先走 S 得 2 → 3，但 R 中没有任何以 3 为起点的有序对，接不上，故 S ∘ R = ∅。

第 3 题（复合闭包实战）
答案：不成立，s(t(R)) ⊊ t(s(R))；其中 t(s(R)) = A × A（全部 9 对）是包含 R 的最小等价关系。
过程：
① 算 s(t(R))：R = {⟨1,2⟩, ⟨1,3⟩} 中没有 2 步连通路，故 t(R) = R；再做对称闭包得 s(t(R)) = {⟨1,2⟩, ⟨2,1⟩, ⟨1,3⟩, ⟨3,1⟩}（共 4 对）。此时 2 → 1 → 3 却缺 ⟨2,3⟩，也不含自环，不是传递关系，更不是等价关系；
② 算 t(s(R))：先对称成双向扇形 2 ↔ 1 ↔ 3，再取传递闭包自动补全 ⟨2,3⟩、⟨3,2⟩ 及三个自环 ⟨1,1⟩、⟨2,2⟩、⟨3,3⟩，得到全部 9 对（A × A）；
③ 因为本题无孤立点，t(s(R)) = t(s(r(R)))，恰好是包含 R 的最小等价关系。

---

## 二、完整展开解析（归档参考）

### 第 1 题：主对角线为 $[1,\, 0,\, 1]$ 的自反与反自反判定

设关系矩阵为 $M_R$，集合为 $A = \{a_1, a_2, a_3\}$，主对角线元素为 $(m_{11}, m_{22}, m_{33}) = (1, 0, 1)$：
1. **自反性**：充要条件是主对角线全为 $1$（即 $\forall x \in A,\ \langle x,x\rangle \in R$）。由于 $m_{22} = 0$，即反例 $\langle a_2, a_2\rangle \notin R$，因此**不是自反关系** ✗。
2. **反自反性**：充要条件是主对角线全为 $0$（即 $\forall x \in A,\ \langle x,x\rangle \notin R$）。由于 $m_{11} = 1$（或 $m_{33} = 1$），即反例 $\langle a_1, a_1\rangle \in R$，因此**不是反自反关系** ✗。

**结论**：**既不自反，也不反自反**（再次印证「不自反 $\neq$ 反自反」）。

---

### 第 2 题：左复合方向检验 $R \circ S$ 与 $S \circ R$

已知 $R = \{\langle 1,2\rangle\},\; S = \{\langle 2,3\rangle\}$，按左复合定义：
$$\langle x,z\rangle \in R \circ S \iff \exists y,\; \langle x,y\rangle \in R \land \langle y,z\rangle \in S$$

1. **计算 $R \circ S$**（先走左 $R$，再走右 $S$）：
   - 存在中转元素 $y = 2$，使得 $\langle 1,2\rangle \in R$ 且 $\langle 2,3\rangle \in S$，故得到 $\langle 1,3\rangle$；
   - 因此 $R \circ S = \{\langle 1,3\rangle\}$。
2. **计算 $S \circ R$**（先走左 $S$，再走右 $R$）：
   - $S$ 中唯一有序对的终点为 $3$，但 $R$ 中不存在以 $3$ 为起点的有序对，找不到任何中转 $y$；
   - 因此 $S \circ R = \varnothing$。

*(也可直接用布尔矩阵乘法验证：$M_R \odot M_S$ 仅在 $(1,3)$ 位置为 $1$，而 $M_S \odot M_R = \mathbf{0}$。)*

---

### 第 3 题：$A=\{1,2,3\},\; R=\{\langle 1,2\rangle, \langle 1,3\rangle\}$ 的复合闭包与最小等价关系

1. **先算 $s(t(R))$**：
   - 传递闭包 $t(R)$：$R$ 中所有边的终点为 $2, 3$，均不出边，没有长度 $\ge 2$ 的有向路径，故 $t(R) = R = \{\langle 1,2\rangle, \langle 1,3\rangle\}$；
   - 对称闭包 $s(t(R))$：补上反向边 $\langle 2,1\rangle, \langle 3,1\rangle$，得
     $$s(t(R)) = \{\langle 1,2\rangle,\; \langle 2,1\rangle,\; \langle 1,3\rangle,\; \langle 3,1\rangle\}$$
   - 检验传递性：$\langle 2,1\rangle \in s(t(R))$ 且 $\langle 1,3\rangle \in s(t(R))$，但 $\langle 2,3\rangle \notin s(t(R))$，**传递性被对称操作破坏**（同时也不满足自反性）。

2. **再算 $t(s(R))$**：
   - 先做对称闭包：$s(R) = \{\langle 1,2\rangle, \langle 2,1\rangle, \langle 1,3\rangle, \langle 3,1\rangle\}$，形成以 $1$ 为中心的无向连通星图 $2 \leftrightarrow 1 \leftrightarrow 3$；
   - 再做传递闭包：由 $2 \to 1 \to 3$ 补 $\langle 2,3\rangle$，由 $3 \to 1 \to 2$ 补 $\langle 3,2\rangle$，由 $1 \to 2 \to 1$、$2 \to 1 \to 2$、$3 \to 1 \to 3$ 补齐全部 3 个自环 $\langle 1,1\rangle, \langle 2,2\rangle, \langle 3,3\rangle$；
   - 因此
     $$t(s(R)) = A \times A \quad (\text{共 } 9 \text{ 个有序对})$$

3. **结论**：
   - $s(t(R)) = t(s(R))$ **不成立**（事实上 $s(t(R)) \subsetneq t(s(R))$，$4$ 对 vs $9$ 对）；
   - 包含 $R$ 的最小等价关系由黄金公式 $t(s(r(R)))$ 给出。由于本题中集合 $A$ 的 3 个元素都出现在 $R$ 的边上（无孤立点），故 $t(s(R)) = t(s(r(R))) = A \times A$ 就是包含 $R$ 的**最小等价关系**。
