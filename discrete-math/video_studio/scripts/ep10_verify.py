#!/usr/bin/env python3
r"""
Mathematical verification for Discrete Math EP10:
代数系统与群环域：一张升级塔 + 证群 5 步模板

Verifies:
1. Group upgrade tower examples: <Z+, +>, <N, +>, <Z, +>.
2. Ring vs Field examples: <Z, +, *>, <Q, +, *>, and why 0 has no multiplicative inverse.
3. Exam Proof Example: S = R \ {-1}, a * b = a + b + a*b is an Abelian group
   (exact algebraic identity + exhaustive Fraction tests for closure, associativity,
   commutativity, identity e=0, inverse a^{-1} = -a/(1+a), and a^{-1} != -1).
4. Closing 3-question quiz answers (Q1 <N,+>, Q2 a*b=a+b-2 on R, Q3 <Z,+,*>).
"""
from fractions import Fraction


def star_main(a: Fraction, b: Fraction) -> Fraction:
    return a + b + a * b


def star_quiz2(a: Fraction, b: Fraction) -> Fraction:
    return a + b - Fraction(2)


def verify_tower_examples():
    # 1. <Z+, +>: closed, associative, no identity in Z+
    z_plus = list(range(1, 30))
    for a in z_plus[:10]:
        for b in z_plus[:10]:
            assert a + b > 0, "Z+ closure failed"
            for c in z_plus[:5]:
                assert (a + b) + c == a + (b + c), "Z+ associativity failed"
    # No e in Z+ satisfies 1 + e = 1
    assert all(1 + e != 1 for e in z_plus), "Z+ unexpectedly had an identity"

    # 2. <N, +> (with 0): monoid (identity e=0), but 1 has no inverse in N
    nat = list(range(0, 30))
    e_nat = 0
    assert all(a + e_nat == a and e_nat + a == a for a in nat)
    assert all(1 + x != e_nat for x in nat), "1 unexpectedly has inverse in N"

    # 3. <Z, +>: Abelian group
    z_sample = list(range(-15, 16))
    for a in z_sample:
        assert a + 0 == a and 0 + a == a
        assert a + (-a) == 0 and (-a) + a == 0
        for b in z_sample:
            assert a + b == b + a

    print("[PASS] Tower examples: <Z+, +> semigroup, <N, +> monoid, <Z, +> Abelian group")


def verify_ring_and_field():
    # <Z, +, *>: ring, not a field (2 has no multiplicative inverse in Z)
    z_sample = list(range(-10, 11))
    for a in z_sample:
        for b in z_sample:
            for c in z_sample[:6]:
                assert a * (b + c) == a * b + a * c
                assert (b + c) * a == b * a + c * a
                assert (a * b) * c == a * (b * c)
    assert all(2 * x != 1 for x in range(-100, 101)), "2 should not have inverse in Z"

    # <Q, +, *>: field, every nonzero q has inverse 1/q; 0 has no inverse
    q_sample = [Fraction(n, d) for n in range(-5, 6) for d in (1, 2, 3) if n != 0]
    for q in q_sample:
        inv = Fraction(1, 1) / q
        assert q * inv == 1 and inv * q == 1
        assert Fraction(0) * q == 0  # 0 * x is always 0 != 1
    assert Fraction(0) * Fraction(0) == 0
    print("[PASS] Ring & Field: <Z, +, *> ring not field (2^-1 not in Z); <Q, +, *> field, 0 has no inverse")


def verify_main_custom_group():
    # S = R \ {-1}, a * b = a + b + ab
    # Sample of Fractions excluding -1
    samples = [
        Fraction(-5), Fraction(-3), Fraction(-2), Fraction(-3, 2),
        Fraction(-1, 2), Fraction(-1, 3), Fraction(0), Fraction(1, 3),
        Fraction(1, 2), Fraction(1), Fraction(2), Fraction(5, 2), Fraction(7),
    ]
    assert Fraction(-1) not in samples

    # Step 1: Closure via algebraic identity (a*b + 1) == (a + 1)*(b + 1) != 0
    for a in samples:
        for b in samples:
            ab = star_main(a, b)
            assert ab + 1 == (a + 1) * (b + 1), "Factorization identity failed"
            assert ab != -1, f"Closure failed for a={a}, b={b}"

    # Step 2: Associativity: (a*b)*c == a*(b*c) == a+b+c+ab+bc+ac+abc
    for a in samples[:7]:
        for b in samples[:7]:
            for c in samples[:7]:
                lhs = star_main(star_main(a, b), c)
                rhs = star_main(a, star_main(b, c))
                expanded = a + b + c + a * b + b * c + a * c + a * b * c
                assert lhs == rhs == expanded, f"Associativity failed for {a},{b},{c}"

    # Step 3: Commutativity
    for a in samples:
        for b in samples:
            assert star_main(a, b) == star_main(b, a)

    # Step 4: Identity e = 0 in S
    e = Fraction(0)
    assert e != -1
    for a in samples:
        assert star_main(a, e) == a and star_main(e, a) == a
        # Equation a + x + a*x = a => x*(1+a) = 0 => unique x = 0 since 1+a != 0
        assert (a + 1) != 0

    # Step 5: Inverse a^{-1} = -a / (1 + a), and verify a^{-1} != -1 (belongs to S)
    for a in samples:
        inv = -a / (1 + a)
        assert inv != -1, f"Inverse fell out of S for a={a}"
        # Also verify algebraic proof: inv + 1 == 1 / (1 + a) != 0
        assert inv + 1 == Fraction(1, 1) / (1 + a)
        assert star_main(a, inv) == e and star_main(inv, a) == e

    print("[PASS] Main Exam Proof: <R\\{-1}, *> with a*b=a+b+ab verified all 5 axioms + closure + inv in S")


def verify_quiz():
    # Q1: <N, +> with 0 -> Level 2 (Monoid), lacks inverses for n >= 1
    assert 0 + 5 == 5
    assert all(1 + x != 0 for x in range(0, 100))

    # Q2: <R, *> with a*b = a + b - 2
    samples = [Fraction(-4), Fraction(-1, 2), Fraction(0), Fraction(2), Fraction(5, 3), Fraction(9)]
    e = Fraction(2)
    for a in samples:
        for b in samples:
            assert star_quiz2(a, b) == star_quiz2(b, a)
            for c in samples[:4]:
                assert star_quiz2(star_quiz2(a, b), c) == star_quiz2(a, star_quiz2(b, c)) == a + b + c - 4
        assert star_quiz2(a, e) == a and star_quiz2(e, a) == a
        inv = Fraction(4) - a
        assert star_quiz2(a, inv) == e and star_quiz2(inv, a) == e

    # Q3: <Z, +, *> is a ring, not a field; e.g. 2 has no multiplicative inverse in Z
    assert all(2 * k != 1 for k in range(-50, 51))
    print("[PASS] Quiz 3 questions verified: Q1=Level 2 (Monoid), Q2=(e=2, a^-1=4-a), Q3=Ring not Field (e.g. 2)")


if __name__ == "__main__":
    verify_tower_examples()
    verify_ring_and_field()
    verify_main_custom_group()
    verify_quiz()
    print("[ALL PASS] EP10 mathematical verification 100% succeeded.")
