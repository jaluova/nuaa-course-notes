# EP03《一阶逻辑：符号化防反铁律与前束范式三步法》评论区置顶答案

---

## 一、置顶评论直接粘贴版（无 LaTeX 符号，可直接复制发小红书 / B 站评论区）

核对本集结尾 3 道自测题答案👇

【01｜10 秒心算】∃x ∀y ¬P(x, y)
- 推导：¬ 向右穿过 ∀x 翻成 ∃x，得到 ∃x ¬∃y P(x, y)；再向右穿过 ∃y 翻成 ∀y，得到 ∃x ∀y ¬P(x, y)。

【02｜期末符号化】∃x (S(x) ∧ C(x) ∧ P(x))
- 防坑提醒：存在量词 ∃ 必须配 ∧（合取），绝不能写成 ∃x (S(x) → (C(x) ∧ P(x)))，否则全总个体域里只要有一只猫让 S(x) 为假，整个蕴含就自动为真，变成废话！

【03｜前束范式计算】∃u ∀v (¬P(u) ∨ Q(v))（写成 ∀v ∃u (¬P(u) ∨ Q(v)) 或 ∃u ∀v (P(u) → Q(v)) 也对！）
- 第 1 步先换名消重名：前后两个 ∀x 撞名，把前面改成 u、后面改成 v（或只改其中一个），得 ∀u P(u) → ∀v Q(v)（绝不能直接合并写成 ∀x (P(x) → Q(x))！）。
- 第 2 步消蕴含 + 否定穿量词翻转：¬∀u P(u) ∨ ∀v Q(v) ⇔ ∃u ¬P(u) ∨ ∀v Q(v)。
- 第 3 步量词全提最前：∃u ∀v (¬P(u) ∨ Q(v))（u 与 v 互不干扰，写成 ∀v ∃u 也等值，前束范式答案不唯一）。

---

## 二、完整展开解析（考场规范写法）

### 题目 01（10 秒心算）

**题干**：把 $\neg\forall x\,\exists y\,P(x, y)$ 的否定号一路推进最内层，写出等值公式。

**规范解答**：
- 利用量词否定等值式（$\neg\forall x\,A(x) \iff \exists x\,\neg A(x)$，$\neg\exists y\,B(y) \iff \forall y\,\neg B(y)$）：
  $$\neg\forall x\,\exists y\,P(x, y) \iff \exists x\,\neg\exists y\,P(x, y) \iff \exists x\,\forall y\,\neg P(x, y)$$

---

### 题目 02（期末符号化）

**题干**：全总个体域中，设 $S(x)$ 表示 $x$ 是大学生、$C(x)$ 表示 $x$ 学过 C++、$P(x)$ 表示 $x$ 学过 Python，符号化「有些大学生既学过 C++ 又学过 Python」。

**规范解答**：
- **标准答案**：
  $$\exists x\,\bigl(S(x) \land C(x) \land P(x)\bigr)$$
- **防反说明**：存在量词 $\exists$ 表示“至少挑出一个同时满足条件的个体”，必须配合取 $\land$。若误配蕴含写成 $\exists x\,\bigl(S(x) \to (C(x) \land P(x))\bigr)$，只要全总个体域中存在任意一个非大学生（如一只猫），使前件 $S(x)$ 为假，蕴含式就恒为真，哪怕全校没有任何学生学过 C++ 和 Python，公式仍为真，完全违背原意。

---

### 题目 03（前束范式计算）

**题干**：求 $\forall x\,P(x) \to \forall x\,Q(x)$ 的一个前束范式。

**规范解答**：
按「换名 $\to$ 消蕴含与翻转 $\to$ 提前」标准三步法：
1. **换名消重名**：前件与后件均使用了约束变元 $x$，先将前件变元改名为 $u$（或同时将后件改名为 $v$）：
   $$\forall x\,P(x) \to \forall x\,Q(x) \iff \forall u\,P(u) \to \forall v\,Q(v)$$
   > **高频扣分坑**：严禁不换名直接硬合并成 $\forall x\,(P(x) \to Q(x))$！反例：取个体域 $D=\{0,1\}$，$P=\{0\}$，$Q=\varnothing$，原式为 $0 \to 0 = 1$（真），而 $\forall x\,(P(x) \to Q(x))$ 在 $x=0$ 时为 $1 \to 0 = 0$（假），两者不等值。
2. **消蕴含 + 否定穿量词翻转**：
   $$\forall u\,P(u) \to \forall v\,Q(v) \iff \neg\forall u\,P(u) \lor \forall v\,Q(v) \iff \exists u\,\neg P(u) \lor \forall v\,Q(v)$$
3. **量词全提最前**：因为 $u$ 不在 $\forall v\,Q(v)$ 中自由出现、$v$ 不在 $\neg P(u)$ 中自由出现，直接把两个量词全部提前：
   $$\exists u\,\forall v\,\bigl(\neg P(u) \lor Q(v)\bigr)$$
   - **答案不唯一说明**：以下写法均与原式逻辑等值，考试中任写其一即可得满分：
     - $\exists u\,\forall v\,\bigl(\neg P(u) \lor Q(v)\bigr)$
     - $\forall v\,\exists u\,\bigl(\neg P(u) \lor Q(v)\bigr)$
     - $\exists u\,\forall v\,\bigl(P(u) \to Q(v)\bigr)$（若保留 $x$ 只改一个变元，如 $\exists u\,\forall x\,(\neg P(u) \lor Q(x))$ 同样完全正确）
