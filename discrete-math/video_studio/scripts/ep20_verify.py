#!/usr/bin/env python3
"""
Programmatic Mathematical Verification for Discrete Math EP20:
隔板法不定方程、铺砖递推建模与非线性换元 (LisanEp20).
Every number, recurrence, closed-form solution, and quiz answer is verified by brute force.
"""
import math
from fractions import Fraction


def verify_problem1_stars_and_bars():
    # Mother equation: x1 + x2 + x3 = 10
    # L1: x1, x2, x3 >= 0
    sol_l1 = [
        (x1, x2, 10 - x1 - x2)
        for x1 in range(11)
        for x2 in range(11 - x1)
    ]
    assert len(sol_l1) == math.comb(10 + 3 - 1, 3 - 1) == 66, f"L1 mismatch: {len(sol_l1)}"

    # L2: x1 >= 2, x2 >= 1, x3 >= 0
    sol_l2 = [(x1, x2, x3) for (x1, x2, x3) in sol_l1 if x1 >= 2 and x2 >= 1 and x3 >= 0]
    # Substitution y1 = x1 - 2, y2 = x2 - 1, y3 = x3 => y1 + y2 + y3 = 7
    sol_l2_sub = [
        (y1, y2, 7 - y1 - y2)
        for y1 in range(8)
        for y2 in range(8 - y1)
    ]
    assert len(sol_l2) == len(sol_l2_sub) == math.comb(7 + 3 - 1, 3 - 1) == 36

    # L3: x1 >= 2, 1 <= x2 <= 4, x3 >= 0
    # Equivalently y1 + y2 + y3 = 7 with y2 <= 3
    sol_l3 = [(x1, x2, x3) for (x1, x2, x3) in sol_l2 if x2 <= 4]
    # Violation complement: y2 >= 4 => z2 = y2 - 4 >= 0 => y1 + z2 + y3 = 3
    sol_viol = [(x1, x2, x3) for (x1, x2, x3) in sol_l2 if x2 >= 5]
    assert len(sol_viol) == math.comb(3 + 3 - 1, 3 - 1) == 10
    assert len(sol_l3) == 36 - 10 == 26
    assert len(sol_l3) + len(sol_viol) == len(sol_l2)

    print("[PASS] Problem 1 (Stars & Bars 3-level jump): L1=66, L2=36, Viol=10, L3=26")


def brute_tile_count(n: int, c1: int, c2: int) -> int:
    """Enumerate all valid tilings of 1 x n corridor using c1 colors of 1x1 and c2 colors of 1x2."""
    total = 0

    def dfs(rem: int, mult: int):
        nonlocal total
        if rem == 0:
            total += mult
            return
        if rem >= 1:
            dfs(rem - 1, mult * c1)
        if rem >= 2:
            dfs(rem - 2, mult * c2)

    dfs(n, 1)
    return total


def verify_problem2_tiling():
    # 1x1 tile: 1 color (gray), 1x2 tile: 2 colors (vermilion / gold)
    # Recurrence: a_n = a_{n-1} + 2 a_{n-2}, a_1 = 1, a_2 = 3
    # Characteristic: r^2 - r - 2 = (r - 2)(r + 1) = 0 => r1 = 2, r2 = -1
    # Closed form: a_n = (2^(n+1) + (-1)^n) / 3
    a = {1: 1, 2: 3}
    for n in range(3, 13):
        a[n] = a[n - 1] + 2 * a[n - 2]

    for n in range(1, 13):
        num = 2 ** (n + 1) + ((-1) ** n)
        assert num % 3 == 0
        closed = num // 3
        assert closed == a[n], f"Closed form mismatch at n={n}: {closed} vs {a[n]}"
        if n <= 10:
            bf = brute_tile_count(n, c1=1, c2=2)
            assert bf == a[n], f"Brute force mismatch at n={n}: {bf} vs {a[n]}"

    assert (a[1], a[2], a[3], a[4], a[5]) == (1, 3, 5, 11, 21)
    # Also verify linear system for A, B in a_n = A*2^n + B*(-1)^n
    A = Fraction(2, 3)
    B = Fraction(1, 3)
    assert 2 * A - B == 1 and 4 * A + B == 3
    print("[PASS] Problem 2 (Tiling 1xn): a_1=1, a_2=3, a_3=5, a_4=11; closed=(2^(n+1)+(-1)^n)/3 verified to n=12")


def verify_problem3_nonlinear_sub():
    # b_n^2 - 4 b_{n-1}^2 + 3 b_{n-2}^2 = 0, b_n > 0, b_0 = sqrt(2), b_1 = 2
    # Let c_n = b_n^2 => c_n - 4 c_{n-1} + 3 c_{n-2} = 0, c_0 = 2, c_1 = 4
    # Characteristic: r^2 - 4r + 3 = (r - 1)(r - 3) = 0 => r1 = 1, r2 = 3
    # c_n = A + B * 3^n => A + B = 2, A + 3B = 4 => A = 1, B = 1 => c_n = 1 + 3^n
    # b_n = sqrt(1 + 3^n)
    c = {0: 2, 1: 4}
    for n in range(2, 13):
        c[n] = 4 * c[n - 1] - 3 * c[n - 2]

    for n in range(0, 13):
        closed_c = 1 + 3 ** n
        assert c[n] == closed_c, f"c_n mismatch at n={n}: {c[n]} vs {closed_c}"
        b_n = math.sqrt(closed_c)
        assert b_n > 0
        if n >= 2:
            b_prev1 = math.sqrt(1 + 3 ** (n - 1))
            b_prev2 = math.sqrt(1 + 3 ** (n - 2))
            resid = abs(b_n ** 2 - 4 * b_prev1 ** 2 + 3 * b_prev2 ** 2)
            assert resid < 1e-9, f"Residual too large at n={n}: {resid}"

    assert c[0] == 2 and c[1] == 4 and c[2] == 10 and c[3] == 28
    print("[PASS] Problem 3 (Nonlinear Substitution): c_n = 1 + 3^n, b_n = sqrt(1 + 3^n), b_0=sqrt(2), b_1=2, b_2=sqrt(10)")


def verify_cheat_sheet_examples():
    # Product recurrence: b_n = b_{n-1} * b_{n-2} => ln b_n = ln b_{n-1} + ln b_{n-2}
    b_prod = [2.0, 3.0]
    for _ in range(6):
        b_prod.append(b_prod[-1] * b_prod[-2])
    c_log = [math.log(v) for v in b_prod]
    for n in range(2, len(c_log)):
        assert abs(c_log[n] - (c_log[n - 1] + c_log[n - 2])) < 1e-11

    # Reciprocal recurrence: b_n = b_{n-1} / (1 + b_{n-1}) => 1/b_n = 1/b_{n-1} + 1
    b_rec = [Fraction(1, 2)]
    for _ in range(8):
        prev = b_rec[-1]
        b_rec.append(prev / (1 + prev))
    for n in range(1, len(b_rec)):
        assert Fraction(1, 1) / b_rec[n] == Fraction(1, 1) / b_rec[n - 1] + 1

    print("[PASS] Cheat-sheet transforms (ln b_n, 1/b_n) verified")


def verify_quizzes():
    # Quiz 1: x1 + x2 + x3 = 6, x1, x2, x3 >= 1
    q1 = [
        (x1, x2, 6 - x1 - x2)
        for x1 in range(1, 7)
        for x2 in range(1, 7 - x1)
        if 6 - x1 - x2 >= 1
    ]
    assert len(q1) == math.comb(3 + 3 - 1, 3 - 1) == math.comb(6 - 1, 3 - 1) == 10

    # Quiz 2: 1x1 has 3 colors, 1x2 has 1 color => a_n = 3 a_{n-1} + a_{n-2}, a_1 = 3, a_2 = 10
    q2 = {1: 3, 2: 10}
    for n in range(3, 9):
        q2[n] = 3 * q2[n - 1] + q2[n - 2]
    for n in range(1, 9):
        bf = brute_tile_count(n, c1=3, c2=1)
        assert bf == q2[n], f"Quiz 2 mismatch at n={n}: {bf} vs {q2[n]}"
    assert (q2[1], q2[2], q2[3]) == (3, 10, 33)

    # Quiz 3: b_n^2 = 4 b_{n-1}^2 (b_n > 0, n >= 1), b_0 = 3 => c_n = 9 * 4^n => b_n = 3 * 2^n
    c3 = {0: 9}
    for n in range(1, 13):
        c3[n] = 4 * c3[n - 1]
        assert c3[n] == 9 * (4 ** n)
        bn = 3 * (2 ** n)
        assert bn * bn == c3[n]
        assert bn > 0

    print("[PASS] All 3 Quizzes verified: Q1=10; Q2=(a_n=3a_{n-1}+a_{n-2}, a_1=3, a_2=10); Q3=(b_n = 3 * 2^n)")


def main():
    verify_problem1_stars_and_bars()
    verify_problem2_tiling()
    verify_problem3_nonlinear_sub()
    verify_cheat_sheet_examples()
    verify_quizzes()
    print("=== EP20 MATH VERIFICATION: 100% PASS ===")


if __name__ == "__main__":
    main()
