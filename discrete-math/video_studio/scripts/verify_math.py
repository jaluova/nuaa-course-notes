#!/usr/bin/env python3
"""
Programmatic truth-table verifier for Discrete Math EP01: 主析取与主合取范式.
Verifies every in-video example, intermediate equivalence step, minterm/maxterm
indices, and all 3 closing quiz exercises + comment-section answers.
"""
from itertools import product


def eval_formula(fn, n_vars):
    minterms = []
    maxterms = []
    for bits in product([0, 1], repeat=n_vars):
        idx = int("".join(str(b) for b in bits), 2)
        val = int(bool(fn(*bits)))
        if val == 1:
            minterms.append(idx)
        else:
            maxterms.append(idx)
    return minterms, maxterms


def imp(a, b):
    return (not a) or b


def check_case(name, n_vars, steps, expected_M, expected_m):
    ref_m, ref_M = eval_formula(steps[0][1], n_vars)
    for step_name, fn in steps[1:]:
        m_i, M_i = eval_formula(fn, n_vars)
        assert m_i == ref_m and M_i == ref_M, (
            f"[{name}] Step '{step_name}' mismatch: got m={m_i}, M={M_i}, expected m={ref_m}, M={ref_M}"
        )
    assert ref_M == expected_M, f"[{name}] Maxterms mismatch: got {ref_M}, expected {expected_M}"
    assert ref_m == expected_m, f"[{name}] Minterms mismatch: got {ref_m}, expected {expected_m}"
    full = set(range(1 << n_vars))
    assert set(ref_m) | set(ref_M) == full and set(ref_m) & set(ref_M) == set()
    print(f"PASS | {name}")
    print(f"       M (成假/主合取) = {ref_M}  ({[format(i, f'0{n_vars}b') for i in ref_M]})")
    print(f"       m (成真/主析取) = {ref_m}  ({[format(i, f'0{n_vars}b') for i in ref_m]})")


def main():
    # Intuition check: m2 = ¬p ∧ q ∧ ¬r, M2 = p ∨ ¬q ∨ r
    m_m2, _ = eval_formula(lambda p, q, r: (not p) and q and (not r), 3)
    assert m_m2 == [2], f"m2 check failed: {m_m2}"
    _, M_M2 = eval_formula(lambda p, q, r: p or (not q) or r, 3)
    assert M_M2 == [2], f"M2 check failed: {M_M2}"
    print("PASS | 直觉示例 m2 (010 唯一成真) & M2 (010 唯一成假)")

    # Example 1 (Scene 03): A = (¬p -> q) ∧ (p -> r)
    check_case(
        "例1 (S03): (¬p → q) ∧ (p → r)",
        3,
        [
            ("原式", lambda p, q, r: imp(not p, q) and imp(p, r)),
            ("消蕴含", lambda p, q, r: (p or q) and ((not p) or r)),
            (
                "补缺项主合取",
                lambda p, q, r: (p or q or r)
                and (p or q or (not r))
                and ((not p) or q or r)
                and ((not p) or (not q) or r),
            ),
        ],
        expected_M=[0, 1, 4, 6],
        expected_m=[2, 3, 5, 7],
    )

    # Example 2 (Scene 04): B = (p -> ¬q) -> r
    check_case(
        "例2 (S04): (p → ¬q) → r",
        3,
        [
            ("原式", lambda p, q, r: imp(imp(p, not q), r)),
            ("消蕴含+德摩根", lambda p, q, r: (p and q) or r),
        ],
        expected_M=[0, 2, 4],
        expected_m=[1, 3, 5, 6, 7],
    )

    # Example 3 (Scene 05): 选派甲(p)乙(q)丙(r)出差 (1~2人)
    check_case(
        "例3 (S05): (p → q) ∧ (r → ¬q) ∧ (¬q → (p ∨ r))",
        3,
        [
            ("原式", lambda p, q, r: imp(p, q) and imp(r, not q) and imp(not q, p or r)),
            ("消蕴含", lambda p, q, r: ((not p) or q) and ((not q) or (not r)) and (p or q or r)),
        ],
        expected_M=[0, 3, 4, 5, 7],
        expected_m=[1, 2, 6],
    )
    # Check 1~2 persons constraint on surviving assignments 001, 010, 110
    for idx in [1, 2, 6]:
        cnt = bin(idx).count("1")
        assert 1 <= cnt <= 2, f"Plan {idx:03b} violates 1~2 person rule"
    print("PASS | 例3 全部 3 个可行方案 (001只派丙, 010只派乙, 110派甲和乙) 均满足 1~2 人")

    # Quiz 1 (2 vars): m0 ∨ m3
    check_case(
        "练习1 (基础心算): m0 ∨ m3 (p, q)",
        2,
        [
            ("主析取 m0 ∨ m3", lambda p, q: ((not p) and (not q)) or (p and q)),
            ("主合取 M1 ∧ M2", lambda p, q: (p or (not q)) and ((not p) or q)),
        ],
        expected_M=[1, 2],
        expected_m=[0, 3],
    )

    # Quiz 2 (3 vars): (p -> q) ∧ (q -> r)
    check_case(
        "练习2 (期末标准): (p → q) ∧ (q → r)",
        3,
        [
            ("原式", lambda p, q, r: imp(p, q) and imp(q, r)),
            ("消蕴含", lambda p, q, r: ((not p) or q) and ((not q) or r)),
            (
                "主合取",
                lambda p, q, r: (p or (not q) or r)
                and ((not p) or q or r)
                and ((not p) or q or (not r))
                and ((not p) or (not q) or r),
            ),
        ],
        expected_M=[2, 4, 5, 6],
        expected_m=[0, 1, 3, 7],
    )

    # Quiz 3 (3 vars, word problem):
    # ① 甲乙至少去一人: p ∨ q
    # ② 若甲去则丙不去: p → ¬r
    # ③ 若乙不去则丙去: ¬q → r
    check_case(
        "练习3 (情境应用): (p ∨ q) ∧ (p → ¬r) ∧ (¬q → r)",
        3,
        [
            ("原式", lambda p, q, r: (p or q) and imp(p, not r) and imp(not q, r)),
            ("消蕴含", lambda p, q, r: (p or q) and ((not p) or (not r)) and (q or r)),
        ],
        expected_M=[0, 1, 4, 5, 7],
        expected_m=[2, 3, 6],
    )
    print("\nALL MATH VERIFICATIONS PASSED 100%.")


if __name__ == "__main__":
    main()
