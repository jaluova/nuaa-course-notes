#!/usr/bin/env python3
"""
Mathematical verification for Discrete Math EP04:
二元关系：三大闭包补边法与哈斯图 8 元素双范围铁律
Verifies every closure, relation matrix, Hasse cover relation, 8 special elements, and all 3 quiz problems.
"""
from math import gcd, lcm


def reflexive_closure(A, R):
    return set(R) | {(x, x) for x in A}


def symmetric_closure(R):
    return set(R) | {(y, x) for (x, y) in R}


def transitive_closure(A, R):
    # Warshall's algorithm on finite set A
    elems = list(A)
    idx = {x: i for i, x in enumerate(elems)}
    n = len(elems)
    M = [[0] * n for _ in range(n)]
    for x, y in R:
        M[idx[x]][idx[y]] = 1
    for k in range(n):
        for i in range(n):
            if M[i][k]:
                for j in range(n):
                    if M[k][j]:
                        M[i][j] = 1
    return {(elems[i], elems[j]) for i in range(n) for j in range(n) if M[i][j]}


def relation_matrix(elems, R):
    return [[1 if (x, y) in R else 0 for y in elems] for x in elems]


def divisors(n):
    return sorted(d for d in range(1, n + 1) if n % d == 0)


def divisibility_relation(S):
    return {(x, y) for x in S for y in S if y % x == 0}


def hasse_covers(S, rel):
    # x < y and no z with x < z < y
    strict = {(x, y) for (x, y) in rel if x != y}
    covers = set()
    for x, y in strict:
        if not any((x, z) in strict and (z, y) in strict for z in S):
            covers.add((x, y))
    return covers


def analyze_poset_subset(A, rel, B):
    # Ensure partial order
    assert all((x, x) in rel for x in A), "Not reflexive"
    assert all((y, x) not in rel or x == y for (x, y) in rel), "Not antisymmetric"
    assert all(
        (x, z) in rel
        for (x, y) in rel
        for (y2, z) in rel
        if y == y2
    ), "Not transitive"

    B_set = set(B)
    assert B_set.issubset(set(A))

    minimal = sorted(b for b in B_set if not any(x != b and (x, b) in rel for x in B_set))
    maximal = sorted(b for b in B_set if not any(x != b and (b, x) in rel for x in B_set))
    least = [b for b in B_set if all((b, x) in rel for x in B_set)]
    greatest = [b for b in B_set if all((x, b) in rel for x in B_set)]

    upper_bounds = sorted(a for a in A if all((b, a) in rel for b in B_set))
    lower_bounds = sorted(a for a in A if all((a, b) in rel for b in B_set))

    lub = [u for u in upper_bounds if all((u, u2) in rel for u2 in upper_bounds)]
    glb = [l for l in lower_bounds if all((l2, l) in rel for l2 in lower_bounds)]

    return {
        "minimal": minimal,
        "maximal": maximal,
        "least": least[0] if len(least) == 1 else None,
        "greatest": greatest[0] if len(greatest) == 1 else None,
        "upper_bounds": upper_bounds,
        "lower_bounds": lower_bounds,
        "lub": lub[0] if len(lub) == 1 else None,
        "glb": glb[0] if len(glb) == 1 else None,
    }


def main():
    # 1. Scene 02: 4-node chain closures
    A2 = [1, 2, 3, 4]
    R2 = {(1, 2), (2, 3), (3, 4)}
    rR2 = reflexive_closure(A2, R2)
    sR2 = symmetric_closure(R2)
    tR2 = transitive_closure(A2, R2)

    assert rR2 == R2 | {(1, 1), (2, 2), (3, 3), (4, 4)}
    assert sR2 == R2 | {(2, 1), (3, 2), (4, 3)}
    assert tR2 == R2 | {(1, 3), (2, 4), (1, 4)}

    assert relation_matrix(A2, R2) == [
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
        [0, 0, 0, 0],
    ]
    assert relation_matrix(A2, rR2) == [
        [1, 1, 0, 0],
        [0, 1, 1, 0],
        [0, 0, 1, 1],
        [0, 0, 0, 1],
    ]
    assert relation_matrix(A2, sR2) == [
        [0, 1, 0, 0],
        [1, 0, 1, 0],
        [0, 1, 0, 1],
        [0, 0, 1, 0],
    ]
    assert relation_matrix(A2, tR2) == [
        [0, 1, 1, 1],
        [0, 0, 1, 1],
        [0, 0, 0, 1],
        [0, 0, 0, 0],
    ]
    print("[PASS] S02 4-node chain closures & matrices verified.")

    # 2. Scene 03: Transitive closure self-loop pitfall
    A3 = [1, 2, 3]
    R3 = {(1, 2), (2, 1)}
    tR3 = transitive_closure(A3, R3)
    assert tR3 == {(1, 2), (2, 1), (1, 1), (2, 2)}
    assert len(tR3) == 4
    assert (3, 3) not in tR3
    print("[PASS] S03 transitive self-loop pitfall verified: |t(R)| = 4, (3,3) not included.")

    # 3. Scene 04: Hasse diagram of <S_12, |>
    S12 = divisors(12)
    assert S12 == [1, 2, 3, 4, 6, 12]
    rel12 = divisibility_relation(S12)
    loops12 = {(x, x) for x in S12}
    covers12 = hasse_covers(S12, rel12)
    trans_edges12 = rel12 - loops12 - covers12
    assert covers12 == {(1, 2), (1, 3), (2, 4), (2, 6), (3, 6), (4, 12), (6, 12)}
    assert trans_edges12 == {(1, 4), (1, 6), (1, 12), (2, 12), (3, 12)}
    assert len(rel12) == 18 and len(loops12) == 6 and len(covers12) == 7 and len(trans_edges12) == 5
    print("[PASS] S04 <S_12, |> Hasse slimming verified: 6 loops, 5 transitive edges, 7 Hasse edges.")

    # 4. Scene 05: 8 special elements for B = {2, 3, 4, 6} in <S_12, |>
    B5 = [2, 3, 4, 6]
    res5 = analyze_poset_subset(S12, rel12, B5)
    assert res5 == {
        "minimal": [2, 3],
        "maximal": [4, 6],
        "least": None,
        "greatest": None,
        "upper_bounds": [12],
        "lower_bounds": [1],
        "lub": 12,
        "glb": 1,
    }
    assert lcm(*B5) == 12 and gcd(*B5) == 1
    print("[PASS] S05 <S_12, |> B={2,3,4,6} 8 elements verified:", res5)

    # 5. Scene 07: Quiz 01
    Aq1 = [1, 2]
    Rq1 = {(1, 2), (2, 1)}
    tRq1 = transitive_closure(Aq1, Rq1)
    assert tRq1 == {(1, 2), (2, 1), (1, 1), (2, 2)} and len(tRq1) == 4
    print("[PASS] Quiz 01 verified: |t(R)| = 4.")

    # 6. Scene 07: Quiz 02
    Aq2 = [1, 2, 3]
    Rq2 = {(1, 2), (2, 3)}
    assert reflexive_closure(Aq2, Rq2) == {(1, 2), (2, 3), (1, 1), (2, 2), (3, 3)}
    assert symmetric_closure(Rq2) == {(1, 2), (2, 3), (2, 1), (3, 2)}
    assert transitive_closure(Aq2, Rq2) == {(1, 2), (2, 3), (1, 3)}
    print("[PASS] Quiz 02 verified: r(R) has 5, s(R) has 4, t(R) has 3.")

    # 7. Scene 07: Quiz 03
    S24 = divisors(24)
    assert S24 == [1, 2, 3, 4, 6, 8, 12, 24]
    rel24 = divisibility_relation(S24)
    res_q3 = analyze_poset_subset(S24, rel24, [2, 3, 4, 6])
    assert res_q3 == {
        "minimal": [2, 3],
        "maximal": [4, 6],
        "least": None,
        "greatest": None,
        "upper_bounds": [12, 24],
        "lower_bounds": [1],
        "lub": 12,
        "glb": 1,
    }
    print("[PASS] Quiz 03 verified: <S_24, |> B={2,3,4,6}:", res_q3)
    print("\nALL EP04 MATHEMATICAL CHECKS PASSED 100%!")


if __name__ == "__main__":
    main()
