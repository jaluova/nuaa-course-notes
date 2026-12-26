#!/usr/bin/env python3
"""
Programmatic Mathematical Verification for Discrete Math EP15:
《嵌套容斥原理、函数左复合陷阱与集合证明模板》
Every number, identity, step, and quiz answer in EP15 must pass 100% before production.
"""
from itertools import product


def verify_s02_inclusion_exclusion():
    U = set(range(1, 211))
    A3 = {n for n in U if n % 3 == 0}
    A5 = {n for n in U if n % 5 == 0}
    A7 = {n for n in U if n % 7 == 0}

    assert len(U) == 210
    assert len(A3) == 70
    assert len(A5) == 42
    assert len(A7) == 30
    assert len(A3 & A5) == 14
    assert len(A3 & A7) == 10
    assert len(A5 & A7) == 6
    assert len(A3 & A5 & A7) == 2

    # Q1: Not divisible by 3, 5, or 7
    q1_brute = len(U - (A3 | A5 | A7))
    q1_formula = 210 - (70 + 42 + 30) + (14 + 10 + 6) - 2
    assert q1_brute == q1_formula == 96, f"Q1 mismatch: {q1_brute} vs {q1_formula}"

    # Q2: Divisible by 3 or 5, but NOT by 7
    q2_brute = len((A3 | A5) - A7)
    union_3_5 = 70 + 42 - 14  # 98
    overlap_with_7 = 10 + 6 - 2  # 14
    q2_formula = union_3_5 - overlap_with_7
    assert union_3_5 == 98
    assert overlap_with_7 == 14
    assert q2_brute == q2_formula == 84, f"Q2 mismatch: {q2_brute} vs {q2_formula}"

    # Bonus: Divisible by EXACTLY two of {3, 5, 7}
    exact2_brute = len([n for n in U if ((n % 3 == 0) + (n % 5 == 0) + (n % 7 == 0)) == 2])
    exact2_formula = (14 + 10 + 6) - 3 * 2
    assert exact2_brute == exact2_formula == 24

    # All 8 disjoint Venn regions
    only3 = len(A3 - A5 - A7)
    only5 = len(A5 - A3 - A7)
    only7 = len(A7 - A3 - A5)
    only35 = len((A3 & A5) - A7)
    only37 = len((A3 & A7) - A5)
    only57 = len((A5 & A7) - A3)
    all357 = len(A3 & A5 & A7)
    none357 = len(U - A3 - A5 - A7)
    assert (only3, only5, only7, only35, only37, only57, all357, none357) == (48, 24, 16, 12, 8, 4, 2, 96)
    assert sum((only3, only5, only7, only35, only37, only57, all357, none357)) == 210
    assert only3 + only5 + only35 == 84
    print("[PASS] S02 Inclusion-Exclusion (1..210; Q1=96, Q2=84, exact2=24, Venn partition verified)")


def verify_s03_left_composition():
    f = lambda x: 3 * x + 1
    g = lambda x: x * x - 2
    f_inv = lambda y: (y - 1) / 3

    # Left composition (f o g)(x) = g(f(x)) = 9x^2 + 6x - 1
    # (g o f)(x) = f(g(x)) = 3x^2 - 5
    for x in [-10, -3, -1, 0, 1, 2, 5, 7.5]:
        fog_val = g(f(x))
        fog_poly = 9 * x * x + 6 * x - 1
        assert abs(fog_val - fog_poly) < 1e-9

        gof_val = f(g(x))
        gof_poly = 3 * x * x - 5
        assert abs(gof_val - gof_poly) < 1e-9

        assert abs(f(f_inv(x)) - x) < 1e-9
        assert abs(f_inv(f(x)) - x) < 1e-9

    # Non-commutativity example
    assert g(f(1)) == 14 and f(g(1)) == -2 and g(f(1)) != f(g(1))

    # g(x) = x^2 - 2 counterexamples: not injective, not surjective
    assert g(1) == g(-1) == -1
    for x_int in range(-100, 101):
        assert g(x_int) >= -2 > -5
    print("[PASS] S03 Left Composition ((f o g)(x)=9x^2+6x-1, (g o f)(x)=3x^2-5, f^-1=(x-1)/3, g fails bijection)")


def verify_s04_element_method():
    # Truth-table equivalence of all 5 biconditional steps for <x, y> in A x (B u C)
    for inA, inB, inC in product([False, True], repeat=3):
        s1 = inA and (inB or inC)
        s2 = inA and (inB or inC)
        s3 = (inA and inB) or (inA and inC)
        assert s1 == s2 == s3

    # Exhaustive finite set test
    A = {1, 2}
    B = {"a", "b"}
    C = {"b", "c"}
    lhs = {(x, y) for x in A for y in (B | C)}
    rhs = {(x, y) for x in A for y in B} | {(x, y) for x in A for y in C}
    assert lhs == rhs
    print("[PASS] S04 Element Method (A x (B u C) = (A x B) u (A x C) verified)")


def verify_s05_algebraic_method():
    # Verify (A u B) - C = (A u B) n ~C = (A n ~C) u (B n ~C) = (A - C) u (B - C)
    for a, b, c in product([False, True], repeat=3):
        lhs = (a or b) and (not c)
        step1 = (a or b) and (not c)
        step2 = (a and (not c)) or (b and (not c))
        rhs = (a and (not c)) or (b and (not c))
        assert lhs == step1 == step2 == rhs

    # Also verify symmetric difference expansion X (+) Y = (X n ~Y) u (~X n Y)
    for x, y in product([False, True], repeat=2):
        assert (x != y) == ((x and not y) or ((not x) and y))
    print("[PASS] S05 Algebraic Identity Method ((A u B) - C = (A - C) u (B - C) & X (+) Y verified)")


def verify_s06_quizzes():
    # Quiz 1: 1..60 not divisible by 2 or 3
    U60 = set(range(1, 61))
    A2 = {n for n in U60 if n % 2 == 0}
    A3 = {n for n in U60 if n % 3 == 0}
    assert len(A2) == 30 and len(A3) == 20 and len(A2 & A3) == 10
    q1_brute = len(U60 - (A2 | A3))
    q1_formula = 60 - (30 + 20) + 10
    assert q1_brute == q1_formula == 20

    # Quiz 2: Left composition (f o g)(x) = g(f(x)) for f(x)=x+2, g(x)=2x
    f2 = lambda x: x + 2
    g2 = lambda x: 2 * x
    for x in [-5, 0, 1, 3, 10]:
        assert g2(f2(x)) == 2 * x + 4
        assert f2(g2(x)) == 2 * x + 2

    # Quiz 3: Simplify A - (A - B) = A n B step by step
    for a, b in product([False, True], repeat=2):
        orig = a and not (a and not b)
        step1 = a and not (a and not b)                  # difference def twice
        step2 = a and ((not a) or (not (not b)))         # De Morgan
        step3 = a and ((not a) or b)                     # double negation
        step4 = (a and (not a)) or (a and b)             # distributive
        step5 = False or (a and b)                       # complement / contradiction
        step6 = a and b                                  # identity
        assert orig == step1 == step2 == step3 == step4 == step5 == step6

    print("[PASS] S06 Quizzes (Q1=20, Q2: 2x+4 & 2x+2, Q3: A-(A-B)=A n B verified)")


def main():
    verify_s02_inclusion_exclusion()
    verify_s03_left_composition()
    verify_s04_element_method()
    verify_s05_algebraic_method()
    verify_s06_quizzes()
    print("\nALL EP15 MATH CHECKS 100% PASS!")


if __name__ == "__main__":
    main()
