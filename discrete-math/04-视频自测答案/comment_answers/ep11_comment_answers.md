# EP11《格的代数证明与有限布尔代数同构》评论区置顶答案

---

## 第一部分：置顶评论直接粘贴版（纯文本，无 Markdown 符号）

【EP11 结尾 3 道阶梯自测题 · 参考答案】

✅ 第 1 题（10 秒热身）
10 的补元：10' = 30 / 10 = 3（验证：gcd(10, 3) = 1，lcm(10, 3) = 30）。
判断 B = {1, 5, 6, 30}：是子布尔代数 ✓！
理由：① 含最小元 1、最大元 30，且元素个数 4 = 2²；② 补元成对在内部（1' = 30，5' = 6，6' = 5，30' = 1）；③ 任意两元的 gcd 与 lcm 均留在 B 内（如 gcd(5, 6) = 1，lcm(5, 6) = 30）。

✅ 第 2 题（夹逼法实战：证对偶分配不等式 a ∨ (b ∧ c) ≼ (a ∨ b) ∧ (a ∨ c)）
目标右边是 ∧，触发「往下夹」，拆成两行证：
① 因 a ≼ a 且 b ∧ c ≼ b，由并运算保序性得 a ∨ (b ∧ c) ≼ a ∨ b；
② 同理，因 a ≼ a 且 b ∧ c ≼ c，由保序性得 a ∨ (b ∧ c) ≼ a ∨ c；
③ 由 ①② 知 a ∨ (b ∧ c) 是 a ∨ b 与 a ∨ c 的共同下界，套「往下夹」即得 a ∨ (b ∧ c) ≼ (a ∨ b) ∧ (a ∨ c) ✓。

✅ 第 3 题（同构母题迁移：S₁₀₅，105 = 3 × 5 × 7）
由质因数开关规则：
• f(15) = f(3 × 5) = {a, b}
• f(21) = f(3 × 7) = {a, c}
验证保交：
• 左边：15 ∧ 21 = gcd(15, 21) = 3，故 f(15 ∧ 21) = f(3) = {a}；
• 右边：f(15) ∩ f(21) = {a, b} ∩ {a, c} = {a}；
左右完全相等，验证成立 ✓！

---

## 第二部分：完整考场规范解答（LaTeX 详细版）

### 题 1：在 $\langle S_{30}, \mid \rangle$ 中求 $10$ 的补元，并判断 $B = \{1, 5, 6, 30\}$ 是否为子布尔代数

1. **求 $10$ 的补元**：
   在整除布尔代数 $\langle S_{30}, \mid \rangle$ 中，最小元为 $0 = 1$，最大元为 $1 = 30$，补元公式为 $x' = 30 / x$。
   故 $10' = 30 / 10 = 3$。
   **验证**：$\gcd(10, 3) = 1$ 且 $\operatorname{lcm}(10, 3) = 30$，确为 $10$ 的唯一补元。

2. **判断 $B = \{1, 5, 6, 30\}$ 是否为子布尔代数（三项封闭体检）**：
   - **① 首尾与元素数**：$1 \in B,\; 30 \in B$，且 $|B| = 4 = 2^2$；
   - **② 补元封闭**：$1' = 30 \in B$，$30' = 1 \in B$，$5' = 6 \in B$，$6' = 5 \in B$；
   - **③ 交并封闭**：对任意 $x, y \in B$，仅需验非平凡对 $(5, 6)$：
     $$5 \land 6 = \gcd(5, 6) = 1 \in B, \qquad 5 \lor 6 = \operatorname{lcm}(5, 6) = 30 \in B.$$
   其余含 $1$ 或 $30$ 的运算显然封闭。
   **结论**：$B = \{1, 5, 6, 30\}$ **是** $\langle S_{30}, \mid \rangle$ 的子布尔代数（同构于 $B_4 \cong P(\{u, v\})$）。

---

### 题 2：在任意格 $\langle L, \preccurlyeq \rangle$ 中证明对偶分配不等式 $a \lor (b \land c) \preccurlyeq (a \lor b) \land (a \lor c)$

**证明**（目标右侧为 $\land$，触发「往下夹」法则）：
1. 由下界定义知 $b \land c \preccurlyeq b$，且由自反性有 $a \preccurlyeq a$。
   根据格中并运算的保序性（若 $u_1 \preccurlyeq v_1,\; u_2 \preccurlyeq v_2$，则 $u_1 \lor u_2 \preccurlyeq v_1 \lor v_2$），得：
   $$a \lor (b \land c) \preccurlyeq a \lor b.$$
2. 同理，由 $b \land c \preccurlyeq c$ 与 $a \preccurlyeq a$，再次应用并运算保序性，得：
   $$a \lor (b \land c) \preccurlyeq a \lor c.$$
3. 综合 (1)(2)，$a \lor (b \land c)$ 是 $a \lor b$ 与 $a \lor c$ 的共同下界；而 $(a \lor b) \land (a \lor c)$ 为两者的最大下界（下确界），由「往下夹」法则立即得：
   $$a \lor (b \land c) \preccurlyeq (a \lor b) \land (a \lor c). \quad \blacksquare$$

> **附注（若考场未提前给并运算保序性，可 2 行顺手补证）**：因 $a \preccurlyeq a \lor b$ 且 $b \land c \preccurlyeq b \preccurlyeq a \lor b$，直接由「往上顶」即得 $a \lor (b \land c) \preccurlyeq a \lor b$；同理得 $a \lor (b \land c) \preccurlyeq a \lor c$，再「往下夹」即证毕！

---

### 题 3：$\langle S_{105}, \mid \rangle \cong \langle P(\{a, b, c\}), \subseteq \rangle$ 同构映射与保交验证

已知 $105 = 3 \times 5 \times 7$（3 个不同质数的乘积，无平方因子），$S_{105} = \{1, 3, 5, 7, 15, 21, 35, 105\}$。
设同构映射 $f: S_{105} \to P(\{a, b, c\})$ 由质因数开关定义：
$$f(x) = \{a \mid 3 \text{ 整除 } x\} \cup \{b \mid 5 \text{ 整除 } x\} \cup \{c \mid 7 \text{ 整除 } x\}.$$

1. **写出 $f(15)$ 与 $f(21)$**：
   - 因 $15 = 3 \times 5$，故 $f(15) = \{a, b\}$；
   - 因 $21 = 3 \times 7$，故 $f(21) = \{a, c\}$。

2. **验证 $f(15 \land 21) = f(15) \cap f(21)$**：
   - **左边**：在 $\langle S_{105}, \mid \rangle$ 中，$15 \land 21 = \gcd(15, 21) = 3$，因此
     $$f(15 \land 21) = f(3) = \{a\}.$$
   - **右边**：
     $$f(15) \cap f(21) = \{a, b\} \cap \{a, c\} = \{a\}.$$
   故 $f(15 \land 21) = f(15) \cap f(21)$ 成立。
