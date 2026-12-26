#!/usr/bin/env python3
"""
Programmatic mathematical verification for Discrete Math EP21:
有限群子群、元素阶与代数同态/同构证明 (LisanEp21).
Verifies 100% of Cayley tables, element orders, subgroups, group laws,
homomorphism/isomorphism examples, onto-homomorphism theorem + counterexample,
and all 3 closing quiz exercises.
"""
import itertools
import math


def verify_z10_star():
    G = [1, 3, 7, 9]
    op = lambda a, b: (a * b) % 10
    e = 1

    # 1. Closure & Cayley table
    expected_table = {
        (1, 1): 1, (1, 3): 3, (1, 7): 7, (1, 9): 9,
        (3, 1): 3, (3, 3): 9, (3, 7): 1, (3, 9): 7,
        (7, 1): 7, (7, 3): 1, (7, 7): 9, (7, 9): 3,
        (9, 1): 9, (9, 3): 7, (9, 7): 3, (9, 9): 1,
    }
    for a in G:
        for b in G:
            val = op(a, b)
            assert val in G, f"Not closed: {a}*{b}={val}"
            assert val == expected_table[(a, b)], f"Table mismatch at ({a},{b})"

    # 2. Associativity & Abelian
    for a, b, c in itertools.product(G, repeat=3):
        assert op(op(a, b), c) == op(a, op(b, c))
    for a, b in itertools.product(G, repeat=2):
        assert op(a, b) == op(b, a)

    # 3. Identity & Inverses
    inv = {}
    for a in G:
        assert op(a, e) == a and op(e, a) == a
        invs = [b for b in G if op(a, b) == e and op(b, a) == e]
        assert len(invs) == 1
        inv[a] = invs[0]
    assert inv == {1: 1, 3: 7, 7: 3, 9: 9}

    # 4. Element orders
    orders = {}
    power_trails = {}
    for a in G:
        cur = a
        trail = [cur]
        k = 1
        while cur != e:
            cur = op(cur, a)
            trail.append(cur)
            k += 1
        orders[a] = k
        power_trails[a] = trail
    assert orders == {1: 1, 9: 2, 3: 4, 7: 4}, f"Unexpected orders: {orders}"
    assert power_trails[1] == [1]
    assert power_trails[9] == [9, 1]
    assert power_trails[3] == [3, 9, 7, 1]
    assert power_trails[7] == [7, 9, 3, 1]

    # 5. Brute-force all subgroups of Z_10^*
    subgroups = []
    for r in range(1, len(G) + 1):
        for comb in itertools.combinations(G, r):
            H = set(comb)
            if e not in H:
                continue
            closed = all(op(a, b) in H for a in H for b in H)
            has_inv = all(inv[a] in H for a in H)
            if closed and has_inv:
                subgroups.append(sorted(H))
                assert len(G) % len(H) == 0, "Lagrange violated!"
    assert subgroups == [[1], [1, 9], [1, 3, 7, 9]], f"Unexpected subgroups: {subgroups}"
    print("[PASS] S02: <Z_10^*, *_10> Cayley table, orders {1:1, 9:2, 3:4, 7:4}, inv, subgroups {1}, {1,9}, Z_10^*")


def verify_group_laws_on_s3():
    # Verify shoes-and-socks (a*b)^(-1) = b^(-1)*a^(-1) and left cancellation on non-abelian S_3
    elems = list(itertools.permutations([0, 1, 2]))
    e = (0, 1, 2)
    comp = lambda p, q: tuple(p[q[i]] for i in range(3))

    inv = {}
    for p in elems:
        invs = [q for q in elems if comp(p, q) == e and comp(q, p) == e]
        assert len(invs) == 1
        inv[p] = invs[0]

    non_comm_fail_wrong_order = 0
    for a in elems:
        for b in elems:
            ab = comp(a, b)
            assert inv[ab] == comp(inv[b], inv[a]), "Shoes-and-socks failed!"
            assert comp(ab, comp(inv[b], inv[a])) == e
            assert comp(comp(inv[b], inv[a]), ab) == e
            if inv[ab] != comp(inv[a], inv[b]):
                non_comm_fail_wrong_order += 1
            for c in elems:
                if comp(a, b) == comp(a, c):
                    assert b == c, "Left cancellation failed!"
    assert non_comm_fail_wrong_order > 0, "Expected non-abelian counterexamples to a^-1 b^-1"
    print(f"[PASS] S03: Shoes-and-socks & left cancellation verified on S_3 ({non_comm_fail_wrong_order} non-commuting pairs confirm order reversal)")


def verify_homomorphism_examples():
    # Example A: f: (R, +) -> (R^+, *), f(x) = e^x
    xs = [-3.5, -1.0, 0.0, 0.7, 2.25, 4.0]
    for x in xs:
        for y in xs:
            assert math.isclose(math.exp(x + y), math.exp(x) * math.exp(y), rel_tol=1e-12)
    # Injective check on sample & inverse ln(y)
    for y in [0.05, 0.5, 1.0, 2.718281828, 15.3]:
        assert math.isclose(math.exp(math.log(y)), y, rel_tol=1e-12)

    # Example B: g: (Z, +) -> (Z_3, +_3), g(k) = k mod 3
    g = lambda k: k % 3
    for a in range(-20, 21):
        for b in range(-20, 21):
            assert g(a + b) == (g(a) + g(b)) % 3
    image = {g(k) for k in range(-10, 11)}
    assert image == {0, 1, 2}, "g not surjective"
    assert g(0) == g(3) == 0, "g(0) == g(3) == 0 non-injective witness failed"
    print("[PASS] S04: Example A (e^x isomorphism) & Example B (k mod 3 epimorphism, not injective)")


def verify_onto_homomorphism_and_counterexample():
    # Counterexample when f is NOT onto (codomain is monoid B = ({0,1}, *)):
    # A = ({1}, *), e_A = 1; B = ({0,1}, *), e_B = 1; f(1) = 0
    A = [1]
    B = [0, 1]
    opA = lambda x, y: x * y
    opB = lambda x, y: x * y
    f = lambda x: 0
    for x in A:
        for y in A:
            assert f(opA(x, y)) == opB(f(x), f(y)), "f should be homomorphism"
    e_A, e_B = 1, 1
    assert f(e_A) == 0 != e_B, "Expected f(e_A) != e_B when f is not surjective"
    assert opB(1, f(e_A)) == 0 != 1, "Outsider b_0=1 shows f(e_A) is not identity of B"

    # Positive check on onto homomorphism g: (Z, +) -> (Z_3, +_3)
    g = lambda k: k % 3
    assert g(0) == 0  # f(e_A) = e_B
    for a in range(-15, 16):
        assert (g(a) + g(-a)) % 3 == 0  # f(a^-1) = [f(a)]^-1
    print("[PASS] S05: Onto-homomorphism preserves identity & inverse + non-onto counterexample verified")


def verify_quiz_exercises():
    # Q1 & Q2: <Z_6, +_6>
    G = [0, 1, 2, 3, 4, 5]
    op = lambda a, b: (a + b) % 6
    e = 0
    inv = {a: (-a) % 6 for a in G}

    orders = {}
    for a in G:
        cur = a
        k = 1
        while cur != e:
            cur = op(cur, a)
            k += 1
        orders[a] = k
    assert orders[2] == 3 and orders[3] == 2
    assert orders == {0: 1, 1: 6, 2: 3, 3: 2, 4: 3, 5: 6}

    subgroups = []
    for r in range(1, len(G) + 1):
        for comb in itertools.combinations(G, r):
            H = set(comb)
            if e not in H:
                continue
            if all(op(a, b) in H for a in H for b in H) and all(inv[a] in H for a in H):
                subgroups.append(sorted(H))
    assert subgroups == [[0], [0, 3], [0, 2, 4], [0, 1, 2, 3, 4, 5]], f"Unexpected Z_6 subgroups: {subgroups}"

    # Q3: f: (Z, +) -> (2Z, +), f(k) = 2k
    f = lambda k: 2 * k
    for a in range(-30, 31):
        for b in range(-30, 31):
            assert f(a + b) == f(a) + f(b)
    # Injective on sample
    vals = [f(k) for k in range(-30, 31)]
    assert len(vals) == len(set(vals))
    # Surjective onto 2Z
    for y in range(-60, 61, 2):
        k = y // 2
        assert f(k) == y
    print("[PASS] S06 Quiz: Q1 (|2|=3, |3|=2), Q2 (4 subgroups of Z_6), Q3 (f(k)=2k is isomorphism)")


def main():
    verify_z10_star()
    verify_group_laws_on_s3()
    verify_homomorphism_examples()
    verify_onto_homomorphism_and_counterexample()
    verify_quiz_exercises()
    print("=== EP21 ALL MATH VERIFICATIONS 100% PASS ===")


if __name__ == "__main__":
    main()
