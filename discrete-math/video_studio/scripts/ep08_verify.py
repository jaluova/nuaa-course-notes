#!/usr/bin/env python3
"""
Programmatic verification for Discrete Math EP08:
常系数线性递推方程：重根、撞车升阶与最后代初值
Verifies every recurrence equation, closed-form solution, particular solution substitution,
and all 3 quiz problems for n = 0..10 (or n = 1..10) using exact rational arithmetic.
"""
from fractions import Fraction


def verify_s02_homog_double_root():
    # H(n) - 4 H(n-1) + 4 H(n-2) = 0, H(0) = 0, H(1) = 1
    H = [Fraction(0), Fraction(1)]
    for n in range(2, 11):
        H.append(4 * H[n - 1] - 4 * H[n - 2])

    # Closed form: H(n) = n * 2^(n-1) = (1/2) * n * 2^n
    for n in range(0, 11):
        closed = Fraction(1, 2) * n * (Fraction(2) ** n)
        assert H[n] == closed, f"s02 mismatch at n={n}: rec={H[n]}, closed={closed}"

    # Verify wrong ansatz without multiplying n: H(n) = c * 2^n fails H(0)=0, H(1)=1
    # H(0)=0 => c=0, then H(1) = 2*c = 0 != 1
    assert Fraction(0) * 2 != Fraction(1)
    print(f"[PASS] s02_homog (double root q=2): H(0..6) = {[int(x) for x in H[:7]]}")


def verify_s03_hanoi():
    # T(n) - 2 T(n-1) = 1, T(1) = 1
    T = {1: Fraction(1)}
    for n in range(2, 11):
        T[n] = 2 * T[n - 1] + 1

    # Particular solution T*(n) = P => P - 2P = 1 => P = -1
    P = Fraction(-1)
    assert P - 2 * P == 1

    # Full solution T(n) = c * 2^n - 1, T(1) = 2c - 1 = 1 => c = 1
    c = Fraction(1)
    assert 2 * c - 1 == 1
    for n in range(1, 11):
        closed = c * (2 ** n) + P
        assert T[n] == closed, f"s03 Hanoi mismatch at n={n}: rec={T[n]}, closed={closed}"

    # Verify early-initial-value trap fails: c_wrong * 2^1 = 1 => c_wrong = 1/2
    # Then T_wrong(1) = (1/2)*2^1 - 1 = 0 != 1
    c_wrong = Fraction(1, 2)
    assert c_wrong * 2 - 1 != 1
    print(f"[PASS] s03_hanoi (no collision): T(1..7) = {[int(T[n]) for n in range(1, 8)]}")


def verify_s04_s05_main_collision():
    # H(n) - 4 H(n-1) + 4 H(n-2) = 2^n, H(0) = 0, H(1) = 1
    H = [Fraction(0), Fraction(1)]
    for n in range(2, 11):
        H.append(4 * H[n - 1] - 4 * H[n - 2] + Fraction(2) ** n)

    # Particular solution H*(n) = A * n^2 * 2^n
    # After dividing by 2^(n-2): 4A n^2 - 8A (n-1)^2 + 4A (n-2)^2 = 4
    A = Fraction(1, 2)
    for n in range(2, 11):
        lhs_div = 4 * A * (n ** 2) - 8 * A * ((n - 1) ** 2) + 4 * A * ((n - 2) ** 2)
        assert lhs_div == 4, f"s04 divided lhs mismatch at n={n}: {lhs_div}"
        # Direct substitution into original recurrence
        h_star = lambda k: A * (k ** 2) * (Fraction(2) ** k)
        lhs = h_star(n) - 4 * h_star(n - 1) + 4 * h_star(n - 2)
        assert lhs == Fraction(2) ** n, f"s04 direct substitution failed at n={n}"

    # Initial values on full solution H(n) = (c1 + c2 n) 2^n + (1/2) n^2 2^n
    c1 = Fraction(0)
    c2 = Fraction(0)
    assert (c1 + c2 * 0) * (2 ** 0) + A * (0 ** 2) * (2 ** 0) == H[0]
    assert (c1 + c2 * 1) * (2 ** 1) + A * (1 ** 2) * (2 ** 1) == H[1]

    # Closed form: H(n) = (1/2) n^2 2^n = n^2 * 2^(n-1)
    for n in range(0, 11):
        closed = Fraction(1, 2) * (n ** 2) * (Fraction(2) ** n)
        if n >= 1:
            closed_alt = (n ** 2) * (Fraction(2) ** (n - 1))
            assert closed == closed_alt
        assert H[n] == closed, f"s05 mismatch at n={n}: rec={H[n]}, closed={closed}"

    # Check n=2 verification specifically
    assert H[2] == 8
    assert (2 ** 2) * (2 ** 1) == 8
    print(f"[PASS] s04/s05 main collision (q=2 double, rhs=2^n): H(0..6) = {[int(x) for x in H[:7]]}")


def verify_s07_quizzes():
    # Quiz 1: H(n) - 6 H(n-1) + 9 H(n-2) = 0 => (x - 3)^2 = 0 => q1=q2=3
    # General homogeneous solution: (c1 + c2 n) * 3^n
    for c1, c2 in [(1, 0), (0, 1), (2, -3)]:
        H = [(c1 + c2 * n) * (3 ** n) for n in range(11)]
        for n in range(2, 11):
            assert H[n] - 6 * H[n - 1] + 9 * H[n - 2] == 0
    print("[PASS] Quiz 01: H(n) - 6H(n-1) + 9H(n-2) = 0 -> q1=q2=3, (c1 + c2*n)*3^n")

    # Quiz 2: H(n) - 6 H(n-1) + 9 H(n-2) = 3^n -> collision e=2 -> H*(n) = A * n^2 * 3^n
    # Bonus check: 9A n^2 - 18A (n-1)^2 + 9A (n-2)^2 = 9 => 18A = 9 => A = 1/2
    A2 = Fraction(1, 2)
    h2 = lambda k: A2 * (k ** 2) * (Fraction(3) ** k)
    for n in range(2, 11):
        assert h2(n) - 6 * h2(n - 1) + 9 * h2(n - 2) == Fraction(3) ** n
    print("[PASS] Quiz 02: rhs=3^n collides with q=3 (e=2) -> H*(n) = A*n^2*3^n (A = 1/2)")

    # Quiz 3: H(n) - 3 H(n-1) + 2 H(n-2) = 0, H(0)=1, H(1)=3
    # (x-1)(x-2)=0 => q1=1, q2=2 => c1 + c2*2^n => c1+c2=1, c1+2c2=3 => c2=2, c1=-1
    # H(n) = 2^(n+1) - 1
    H3 = [1, 3]
    for n in range(2, 11):
        H3.append(3 * H3[n - 1] - 2 * H3[n - 2])
    for n in range(0, 11):
        closed3 = (2 ** (n + 1)) - 1
        assert H3[n] == closed3, f"Quiz 03 mismatch at n={n}: rec={H3[n]}, closed={closed3}"
    assert H3[2] == 7
    print(f"[PASS] Quiz 03: H(n) = 2^(n+1) - 1, H(0..6) = {H3[:7]}")


def main():
    verify_s02_homog_double_root()
    verify_s03_hanoi()
    verify_s04_s05_main_collision()
    verify_s07_quizzes()
    print("=== ALL EP08 MATH VERIFICATIONS 100% PASSED ===")


if __name__ == "__main__":
    main()
