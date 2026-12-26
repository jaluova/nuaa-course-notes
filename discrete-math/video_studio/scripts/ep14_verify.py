#!/usr/bin/env python3
"""
Programmatic Mathematical Verification for Discrete Math EP14:
等价关系、商集划分与关系/函数矩阵计数 (100% brute-force & formula cross-check).
"""
import itertools
import math


def verify_scene2_equiv_cake():
    A = list(range(1, 9))
    R = {(x, y) for x in A for y in A if (x - y) % 3 == 0}

    # 1. Verify equivalence relation axioms by brute force
    is_reflexive = all((x, x) in R for x in A)
    is_symmetric = all((y, x) in R for (x, y) in R)
    is_transitive = all(
        (x, z) in R
        for x in A
        for y in A
        for z in A
        if (x, y) in R and (y, z) in R
    )
    assert is_reflexive and is_symmetric and is_transitive, "R is not an equivalence relation!"

    # 2. Compute quotient set A/R
    classes = []
    seen = set()
    for x in A:
        if x not in seen:
            cls = tuple(sorted(y for y in A if (x, y) in R))
            classes.append(cls)
            seen.update(cls)

    expected_classes = [(1, 4, 7), (2, 5, 8), (3, 6)]
    assert classes == expected_classes, f"Unexpected classes: {classes}"

    # 3. Verify 3 partition axioms
    assert all(len(c) > 0 for c in classes), "Empty block!"
    for c1, c2 in itertools.combinations(classes, 2):
        assert set(c1).isdisjoint(c2), f"Blocks overlap: {c1}, {c2}"
    assert set().union(*classes) == set(A), "Union != A!"

    # 4. Verify |R| = sum |B_i|^2
    sizes = [len(c) for c in classes]
    sum_sq = sum(s * s for s in sizes)
    assert sizes == [3, 3, 2], f"Sizes mismatch: {sizes}"
    assert sum_sq == 22 and len(R) == 22, f"|R| mismatch: sum_sq={sum_sq}, |R|={len(R)}"
    print(f"[PASS] Scene 2: A/R = {classes}, sizes={sizes}, |R| = 3^2+3^2+2^2 = {len(R)}")


def verify_scene3_4_relation_matrix_counts():
    for n in (1, 2, 3):
        cells = [(i, j) for i in range(n) for j in range(n)]
        total_cnt = 0
        refl_cnt = 0
        irrefl_cnt = 0
        sym_cnt = 0
        antisym_cnt = 0
        sym_and_antisym_cnt = 0

        for bits in itertools.product((0, 1), repeat=n * n):
            M = [[bits[i * n + j] for j in range(n)] for i in range(n)]
            total_cnt += 1
            is_refl = all(M[i][i] == 1 for i in range(n))
            is_irrefl = all(M[i][i] == 0 for i in range(n))
            is_sym = all(M[i][j] == M[j][i] for i in range(n) for j in range(i + 1, n))
            is_antisym = all(
                not (M[i][j] == 1 and M[j][i] == 1)
                for i in range(n)
                for j in range(i + 1, n)
            )
            if is_refl:
                refl_cnt += 1
            if is_irrefl:
                irrefl_cnt += 1
            if is_sym:
                sym_cnt += 1
            if is_antisym:
                antisym_cnt += 1
            if is_sym and is_antisym:
                sym_and_antisym_cnt += 1

        pairs = n * (n - 1) // 2
        assert total_cnt == 2 ** (n * n)
        assert refl_cnt == 2 ** (n * n - n)
        assert irrefl_cnt == 2 ** (n * n - n)
        assert sym_cnt == 2 ** (n * (n + 1) // 2) == (2 ** n) * (2 ** pairs)
        assert antisym_cnt == (2 ** n) * (3 ** pairs)
        assert sym_and_antisym_cnt == 2 ** n

        print(
            f"[PASS] Scene 3-4 (n={n}): total={total_cnt}, refl={refl_cnt}, "
            f"irrefl={irrefl_cnt}, sym={sym_cnt}, antisym={antisym_cnt}, "
            f"sym&antisym={sym_and_antisym_cnt}"
        )


def verify_scene5_function_counts():
    # Mother example: |A|=4, |B|=3
    A = list(range(4))
    B = list(range(3))

    # 1. All functions A -> B
    all_f = list(itertools.product(B, repeat=len(A)))
    assert len(all_f) == 3 ** 4 == 81

    # 2. Injections B -> A
    inj_b_to_a = [
        f for f in itertools.product(A, repeat=len(B)) if len(set(f)) == len(B)
    ]
    assert len(inj_b_to_a) == math.perm(4, 3) == 4 * 3 * 2 == 24

    # 3. Surjections A -> B via brute force vs Inclusion-Exclusion
    surj_a_to_b = [f for f in all_f if len(set(f)) == len(B)]
    ie_formula = (
        (3 ** 4)
        - math.comb(3, 1) * (2 ** 4)
        + math.comb(3, 2) * (1 ** 4)
    )
    assert ie_formula == 81 - 48 + 3 == 36
    assert len(surj_a_to_b) == 36
    print(
        f"[PASS] Scene 5 (|A|=4, |B|=3): all(A->B)={len(all_f)}, "
        f"inj(B->A)={len(inj_b_to_a)}, surj(A->B)={len(surj_a_to_b)} (IE: 81-48+3={ie_formula})"
    )


def verify_scene6_quizzes():
    # Quiz 1: partition sizes 2, 2, 3
    blocks = [{1, 2}, {3, 4}, {5, 6, 7}]
    R_q1 = {(x, y) for blk in blocks for x in blk for y in blk}
    q1_ans = 2**2 + 2**2 + 3**2
    assert q1_ans == 17 and len(R_q1) == 17

    # Quiz 2: n=3 -> symmetric & antisymmetric
    n = 3
    q2_sym = 2 ** (n * (n + 1) // 2)
    q2_antisym = (2 ** n) * (3 ** (n * (n - 1) // 2))
    assert q2_sym == 2**6 == 64
    assert q2_antisym == (2**3) * (3**3) == 8 * 27 == 216

    # Quiz 3: |A|=4, |B|=2 -> surjections A -> B
    all_q3 = list(itertools.product((0, 1), repeat=4))
    surj_q3 = [f for f in all_q3 if len(set(f)) == 2]
    ie_q3 = (2 ** 4) - math.comb(2, 1) * (1 ** 4)
    assert ie_q3 == 16 - 2 == 14 and len(surj_q3) == 14

    print(
        f"[PASS] Scene 6 Quizzes: Q1=|R|={q1_ans}, "
        f"Q2=(sym={q2_sym}, antisym={q2_antisym}), Q3=surj(4->2)={ie_q3}"
    )


def main():
    verify_scene2_equiv_cake()
    verify_scene3_4_relation_matrix_counts()
    verify_scene5_function_counts()
    verify_scene6_quizzes()
    print("[ALL PASS] EP14 math 100% verified.")


if __name__ == "__main__":
    main()
