#!/usr/bin/env python3
"""
Programmatic Mathematical Verification for Discrete Math EP13:
双运算环与域、零因子与非阿贝尔群 (100% exact verification).
"""
from fractions import Fraction
import math


def verify_custom_ring():
    """S03 & Quiz 2: <Z, oplus, odot> where a oplus b = a + b + 1, a odot b = ab + a + b."""
    oplus = lambda a, b: a + b + 1
    odot = lambda a, b: a * b + a + b

    zero_R = -1
    one_R = 0

    test_vals = list(range(-8, 9))
    for a in test_vals:
        # Additive identity & inverse
        assert oplus(a, zero_R) == a and oplus(zero_R, a) == a
        neg_a = -a - 2
        assert oplus(a, neg_a) == zero_R and oplus(neg_a, a) == zero_R
        # Multiplicative identity
        assert odot(a, one_R) == a and odot(one_R, a) == a
        for b in test_vals:
            assert oplus(a, b) == oplus(b, a)
            assert odot(a, b) == odot(b, a)
            for c in test_vals:
                assert oplus(oplus(a, b), c) == oplus(a, oplus(b, c))
                assert odot(odot(a, b), c) == odot(a, odot(b, c))
                # Left & right distributivity
                lhs = odot(a, oplus(b, c))
                rhs = oplus(odot(a, b), odot(a, c))
                expected = a * b + a * c + 2 * a + b + c + 1
                assert lhs == rhs == expected
                assert odot(oplus(b, c), a) == oplus(odot(b, a), odot(c, a))

    # Non-field counterexample: a = 1 != zero_R (-1)
    # 1 odot x = 0 => 2x + 1 = 0 => x = -1/2 not in Z
    x1 = Fraction(-1, 2)
    assert x1.denominator != 1
    assert odot(Fraction(1), x1) == one_R

    # Check exact units in <Z, oplus, odot>: (a+1)(x+1) = 1 => a in {0, -2}
    units = [a for a in range(-50, 51) if any(odot(a, x) == one_R for x in range(-50, 51))]
    assert units == [-2, 0]

    # Check integral domain (no zero divisors): a odot b = -1 => a = -1 or b = -1
    for a in range(-20, 21):
        for b in range(-20, 21):
            if odot(a, b) == zero_R:
                assert a == zero_R or b == zero_R

    # Quiz 2: a = 2
    add_inv_2 = -2 - 2
    assert add_inv_2 == -4 and oplus(2, add_inv_2) == zero_R
    # Multiplicative inverse of 2: 2 odot x = 0 => 3x + 2 = 0 => x = -2/3 not in Z
    x2 = Fraction(-2, 3)
    assert x2.denominator != 1
    assert odot(Fraction(2), x2) == one_R
    assert all(odot(2, x) != one_R for x in range(-100, 101))
    print("[PASS] S03 & Quiz 2: Custom ring <Z, oplus, odot> verified (0_R=-1, 1_R=0, not a field, Quiz 2: -2=-4, no mult inv).")


def analyze_zn(n: int):
    elems = list(range(n))
    zero_divisors = []
    units = {}
    for a in elems:
        if a == 0:
            continue
        if any((a * b) % n == 0 for b in elems if b != 0):
            zero_divisors.append(a)
        for b in elems:
            if (a * b) % n == 1:
                units[a] = b
                break
    is_field = (len(zero_divisors) == 0) and (len(units) == n - 1) and n >= 2
    return zero_divisors, units, is_field


def is_prime(n: int) -> bool:
    if n < 2:
        return False
    return all(n % d != 0 for d in range(2, int(math.isqrt(n)) + 1))


def verify_zn_examples():
    """S04 Example 2A (Z_6 vs Z_5) & Quiz 1 (Z_8) & prime criterion."""
    zd6, u6, f6 = analyze_zn(6)
    assert zd6 == [2, 3, 4]
    assert sorted(u6.keys()) == [1, 5] and u6 == {1: 1, 5: 5}
    assert not f6
    assert (2 * 3) % 6 == 0 and (4 * 3) % 6 == 0

    zd5, u5, f5 = analyze_zn(5)
    assert zd5 == []
    assert u5 == {1: 1, 2: 3, 3: 2, 4: 4}
    assert f5

    for n in range(2, 31):
        _, _, is_f = analyze_zn(n)
        assert is_f == is_prime(n), f"Failed Z_n prime criterion at n={n}"

    # Quiz 1: Z_8
    zd8, u8, f8 = analyze_zn(8)
    assert zd8 == [2, 4, 6]
    assert sorted(u8.keys()) == [1, 3, 5, 7] and u8 == {1: 1, 3: 3, 5: 5, 7: 7}
    assert not f8
    print("[PASS] S04 Ex2A & Quiz 1: Z_6, Z_5, Z_8 and Z_n field <=> n prime (n=2..30) verified.")


def verify_pair_ring():
    """S04 Example 2B & Quiz 3: <R x R, oplus, odot> componentwise."""
    add = lambda p, q: (p[0] + q[0], p[1] + q[1])
    mul = lambda p, q: (p[0] * q[0], p[1] * q[1])
    zero = (Fraction(0), Fraction(0))
    one = (Fraction(1), Fraction(1))

    # General check on rational samples
    samples = [
        (Fraction(a), Fraction(b))
        for a in (-3, -2, 0, 1, 3)
        for b in (-2, 0, 1, 4)
    ]
    for p in samples:
        assert add(p, zero) == p and mul(p, one) == p
        a, b = p
        if a != 0 and b != 0:
            inv = (Fraction(1) / a, Fraction(1) / b)
            assert mul(p, inv) == one
        elif p != zero:
            partner = (Fraction(0), Fraction(1)) if b == 0 else (Fraction(1), Fraction(0))
            assert partner != zero and mul(p, partner) == zero

    # Quiz 3: (3, 0) and (3, -2)
    p1 = (Fraction(3), Fraction(0))
    assert p1 != zero and mul(p1, (Fraction(0), Fraction(1))) == zero
    p2 = (Fraction(3), Fraction(-2))
    p2_inv = (Fraction(1, 3), Fraction(-1, 2))
    assert mul(p2, p2_inv) == one and mul(p2_inv, p2) == one
    print("[PASS] S04 Ex2B & Quiz 3: <R x R, oplus, odot> units/zero-divisors & (3,0), (3,-2) verified.")


def mat_mul(A, B):
    return (
        (A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]),
        (A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]),
    )


def verify_non_abelian_group():
    """S05: Upper-triangular affine matrix group G and left-composition linear function group."""
    mk = lambda a, b: ((Fraction(a), Fraction(b)), (Fraction(0), Fraction(1)))
    E = mk(1, 0)

    elems = [mk(a, b) for a in (-2, -1, 1, 2, 3) for b in (-3, 0, 1, 2)]
    for A in elems:
        a, b = A[0][0], A[0][1]
        assert a != 0
        assert mat_mul(A, E) == A and mat_mul(E, A) == A
        A_inv = mk(Fraction(1) / a, -b / a)
        assert A_inv[0][0] != 0
        assert mat_mul(A, A_inv) == E and mat_mul(A_inv, A) == E
        for B in elems:
            AB = mat_mul(A, B)
            assert AB[1] == (0, 1) and AB[0][0] == A[0][0] * B[0][0] != 0
            assert AB[0][1] == A[0][0] * B[0][1] + A[0][1]

    # Associativity check on triples
    sub = elems[:6]
    for A in sub:
        for B in sub:
            for C in sub:
                assert mat_mul(mat_mul(A, B), C) == mat_mul(A, mat_mul(B, C))

    # Non-abelian counterexample
    A = mk(2, 1)
    B = mk(1, 3)
    AB = mat_mul(A, B)
    BA = mat_mul(B, A)
    assert AB == mk(2, 7)
    assert BA == mk(2, 4)
    assert AB != BA

    # Left-composition linear function group: (f o g)(x) = g(f(x))
    # f_{a,b}(x) = a*x + b
    lcomp = lambda f, g: (g[0] * f[0], g[0] * f[1] + g[1])
    f1 = (Fraction(2), Fraction(1))  # 2x + 1
    f2 = (Fraction(1), Fraction(3))  # x + 3
    # (f1 o f2)(x) = f2(f1(x)) = (2x+1) + 3 = 2x + 4
    assert lcomp(f1, f2) == (Fraction(2), Fraction(4))
    # (f2 o f1)(x) = f1(f2(x)) = 2(x+3) + 1 = 2x + 7
    assert lcomp(f2, f1) == (Fraction(2), Fraction(7))
    assert lcomp(f1, f2) != lcomp(f2, f1)
    print("[PASS] S05: Matrix group G & left-composition linear function group verified.")


if __name__ == "__main__":
    verify_custom_ring()
    verify_zn_examples()
    verify_pair_ring()
    verify_non_abelian_group()
    print("ALL EP13 MATHEMATICAL VERIFICATIONS PASSED 100%.")
