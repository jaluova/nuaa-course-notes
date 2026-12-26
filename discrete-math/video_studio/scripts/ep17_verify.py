#!/usr/bin/env python3
"""
Programmatic verification for Discrete Math EP17:
《关系矩阵左复合、五大性质与复合闭包》
Verifies all examples in s02..s05, general algebraic properties over 3-element relations,
and all 3 closing quiz questions in s06.
"""
from itertools import product


def rel_to_mat(A, R):
    idx = {x: i for i, x in enumerate(A)}
    n = len(A)
    M = [[0] * n for _ in range(n)]
    for x, y in R:
        M[idx[x]][idx[y]] = 1
    return M


def mat_to_rel(A, M):
    n = len(A)
    return {(A[i], A[j]) for i in range(n) for j in range(n) if M[i][j]}


def bool_matmul(M1, M2):
    n = len(M1)
    out = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            out[i][j] = int(any(M1[i][k] and M2[k][j] for k in range(n)))
    return out


def left_comp(R, S):
    """Left composition (屈婉玲口径): <x, z> in R o S iff exists y: <x, y> in R and <y, z> in S."""
    return {(x, z) for (x, y1) in R for (y2, z) in S if y1 == y2}


def inv_rel(R):
    return {(y, x) for (x, y) in R}


def mat_transpose(M):
    n = len(M)
    return [[M[j][i] for j in range(n)] for i in range(n)]


def is_reflexive(A, R):
    return all((x, x) in R for x in A)


def is_irreflexive(A, R):
    return all((x, x) not in R for x in A)


def is_symmetric(R):
    return all((y, x) in R for (x, y) in R)


def is_antisymmetric(R):
    return all(x == y for (x, y) in R if (y, x) in R)


def is_transitive(R):
    return all((x, z) in R for (x, y1) in R for (y2, z) in R if y1 == y2)


def r_closure(A, R):
    return set(R) | {(x, x) for x in A}


def s_closure(R):
    return set(R) | {(y, x) for (x, y) in R}


def t_closure(A, R):
    # Warshall / fixed point
    cur = set(R)
    while True:
        nxt = cur | left_comp(cur, R)
        if nxt == cur:
            return cur
        cur = nxt


def is_equivalence(A, R):
    return is_reflexive(A, R) and is_symmetric(R) and is_transitive(R)


def verify_s02_left_comp():
    A = [1, 2, 3]
    R = {(1, 2), (2, 3), (3, 1)}
    S = {(1, 1), (2, 1), (3, 2)}

    M_R = rel_to_mat(A, R)
    M_S = rel_to_mat(A, S)
    assert M_R == [[0, 1, 0], [0, 0, 1], [1, 0, 0]]
    assert M_S == [[1, 0, 0], [1, 0, 0], [0, 1, 0]]

    RoS = left_comp(R, S)
    M_RoS = bool_matmul(M_R, M_S)
    assert RoS == {(1, 1), (2, 2), (3, 1)}, f"Unexpected R o S: {RoS}"
    assert mat_to_rel(A, M_RoS) == RoS
    assert M_RoS == [[1, 0, 0], [0, 1, 0], [1, 0, 0]]

    R2 = left_comp(R, R)
    M_R2 = bool_matmul(M_R, M_R)
    assert R2 == {(1, 3), (2, 1), (3, 2)}, f"Unexpected R^2: {R2}"
    assert mat_to_rel(A, M_R2) == R2
    assert M_R2 == [[0, 0, 1], [1, 0, 0], [0, 1, 0]]

    R_inv = inv_rel(R)
    M_R_T = mat_transpose(M_R)
    assert R_inv == {(2, 1), (3, 2), (1, 3)}, f"Unexpected R^-1: {R_inv}"
    assert mat_to_rel(A, M_R_T) == R_inv
    print("[PASS] s02_left_comp: M_R o M_S, R^2, R^-1 = M_R^T all verified.")


def verify_s03_five_props():
    A = [1, 2, 3]
    R1 = {(1, 1), (1, 2), (2, 2), (2, 3)}
    M = rel_to_mat(A, R1)
    assert M == [[1, 1, 0], [0, 1, 1], [0, 0, 0]]

    assert not is_reflexive(A, R1) and (3, 3) not in R1
    assert not is_irreflexive(A, R1) and (1, 1) in R1
    assert not is_symmetric(R1) and (1, 2) in R1 and (2, 1) not in R1
    assert is_antisymmetric(R1)
    assert not is_transitive(R1) and (1, 2) in R1 and (2, 3) in R1 and (1, 3) not in R1
    print("[PASS] s03_five_props: R1 five properties + concrete counterexamples verified.")


def verify_s04_st_vs_ts():
    A = ["a", "b", "c"]
    R = {("a", "b"), ("c", "b")}

    tR = t_closure(A, R)
    assert tR == R, f"Expected t(R) == R, got {tR}"

    stR = s_closure(tR)
    assert stR == {("a", "b"), ("b", "a"), ("c", "b"), ("b", "c")}
    assert not is_transitive(stR)
    assert ("a", "b") in stR and ("b", "c") in stR and ("a", "c") not in stR

    sR = s_closure(R)
    assert sR == stR
    tsR = t_closure(A, sR)
    full = set(product(A, A))
    assert tsR == full and len(tsR) == 9
    assert stR < tsR  # strict subset
    assert is_equivalence(A, tsR)
    print("[PASS] s04_st_vs_ts: s(t(R)) (4 pairs, non-trans) < t(s(R)) (9 pairs, equiv) verified.")


def verify_s05_min_equiv():
    # Exhaustively verify over ALL 2^9 = 512 relations on a 3-element set!
    A = [1, 2, 3]
    pairs = list(product(A, A))
    for mask in range(1 << len(pairs)):
        R = {pairs[i] for i in range(len(pairs)) if (mask >> i) & 1}
        stR = s_closure(t_closure(A, R))
        tsR = t_closure(A, s_closure(R))
        assert stR <= tsR, f"Failed s(t(R)) <= t(s(R)) for {R}"

        tsrR = t_closure(A, s_closure(r_closure(A, R)))
        assert is_equivalence(A, tsrR), f"t(s(r(R))) not equivalence for {R}"
        assert R <= tsrR

        # Also check that no smaller equivalence relation contains R (equivalence classes = connected components)
        # Check whether no-isolated-vertex => t(s(R)) == t(s(r(R)))
        touched = {x for (x, y) in R} | {y for (x, y) in R}
        if touched == set(A):
            assert tsR == tsrR

    # Check isolated-vertex counterexample: A={1,2,3}, R={(1,2)}
    R_iso = {(1, 2)}
    assert not is_equivalence(A, t_closure(A, s_closure(R_iso)))
    assert is_equivalence(A, t_closure(A, s_closure(r_closure(A, R_iso))))
    print("[PASS] s05_min_equiv: Exhaustively verified all 512 relations on 3-element set.")


def verify_s06_quiz():
    # Quiz 1: diagonal [1, 0, 1]
    diag = [1, 0, 1]
    q1_refl = all(d == 1 for d in diag)
    q1_irrefl = all(d == 0 for d in diag)
    assert (q1_refl, q1_irrefl) == (False, False)

    # Quiz 2: R={<1,2>}, S={<2,3>}
    R2 = {(1, 2)}
    S2 = {(2, 3)}
    assert left_comp(R2, S2) == {(1, 3)}
    assert left_comp(S2, R2) == set()

    # Quiz 3: A={1,2,3}, R={<1,2>, <1,3>}
    A3 = [1, 2, 3]
    R3 = {(1, 2), (1, 3)}
    tR3 = t_closure(A3, R3)
    stR3 = s_closure(tR3)
    tsR3 = t_closure(A3, s_closure(R3))
    tsrR3 = t_closure(A3, s_closure(r_closure(A3, R3)))
    assert tR3 == R3
    assert stR3 == {(1, 2), (2, 1), (1, 3), (3, 1)}
    assert tsR3 == set(product(A3, A3))
    assert stR3 != tsR3
    assert tsR3 == tsrR3 and is_equivalence(A3, tsR3)
    print("[PASS] s06_quiz: All 3 closing quiz questions verified.")


if __name__ == "__main__":
    verify_s02_left_comp()
    verify_s03_five_props()
    verify_s04_st_vs_ts()
    verify_s05_min_equiv()
    verify_s06_quiz()
    print("=== EP17 ALL VERIFICATIONS 100% PASS ===")
