#!/usr/bin/env python3
"""
Programmatic First-Order Logic Verification for Discrete Math EP03:
一阶逻辑：符号化防反铁律与前束范式三步法

Exhaustively verifies over finite domains |D| = 2 and |D| = 3:
  1. S02 Student + Cat counterexamples (∀ pairs with →, ∃ pairs with ∧)
  2. S03 Symbolization negation equivalence & quantifier-order non-equivalence
  3. S04 Quantifier negation flip rules & variable-capture counterexample + safe rename
  4. S05 Prenex Normal Form 3-step derivation for ∀x F(x) → ∃y (G(x,y) ∧ ¬H(y))
  5. S07 Quiz 01, 02, 03 exact answers and common-mistake refutations
"""
from itertools import product


def imp(a: bool, b: bool) -> bool:
    return (not a) or b


def all_unary_preds(n: int):
    """Yield all unary predicates on D = range(n) as tuples of bools."""
    return product([False, True], repeat=n)


def all_binary_preds(n: int):
    """Yield all binary predicates on D = range(n) as flat tuples of length n*n."""
    return product([False, True], repeat=n * n)


def verify_s02_student_cat():
    # Domain D = {0: student, 1: cat}
    D = [0, 1]
    # Case A: All students can program; cat is neither a student nor can program.
    S_A = {0: True, 1: False}
    P_A = {0: True, 1: False}
    wrong_all = all(S_A[x] and P_A[x] for x in D)
    right_all = all(imp(S_A[x], P_A[x]) for x in D)
    assert wrong_all is False, "∀x(S(x)∧P(x)) must fail on the cat"
    assert right_all is True, "∀x(S(x)→P(x)) must hold when all students code"

    # Case B: No student can program; cat exists (not a student).
    S_B = {0: True, 1: False}
    P_B = {0: False, 1: False}
    wrong_exists = any(imp(S_B[x], P_B[x]) for x in D)
    right_exists = any(S_B[x] and P_B[x] for x in D)
    assert wrong_exists is True, "∃x(S(x)→P(x)) is vacuously true because of the cat!"
    assert right_exists is False, "∃x(S(x)∧P(x)) must be false when no student codes"

    # Case C: At least one student can program.
    S_C = {0: True, 1: False}
    P_C = {0: True, 1: False}
    assert any(S_C[x] and P_C[x] for x in D) is True
    print("[PASS] S02 Student + Cat model counterexamples verified.")


def verify_s03_symbolize_and_order():
    # Ex 1a: ¬∀x ((A(x) ∧ F(x)) → B(x))  <=>  ∃x (A(x) ∧ F(x) ∧ ¬B(x))
    for n in (2, 3):
        D = range(n)
        checked = 0
        for A in all_unary_preds(n):
            for F in all_unary_preds(n):
                for B in all_unary_preds(n):
                    lhs = not all(imp(A[x] and F[x], B[x]) for x in D)
                    rhs = any(A[x] and F[x] and (not B[x]) for x in D)
                    assert lhs == rhs
                    checked += 1
        print(f"[PASS] S03 Ex1a equivalence verified over all {checked} interpretations on |D|={n}.")

    # Ex 1b: Quantifier order ∀x∃y(y > x) vs ∃y∀x(y > x)
    # Test on Z+ concept (for any finite bound M, ∀x in [1..M] ∃y in [1..M+1] (y>x) is True,
    # while ∃y in [1..M] ∀x in [1..M] (y>x) is False) + finite counterexample R(x,y) := (x != y) on |D|=2,3.
    for n in (2, 3):
        D = range(n)
        R = lambda x, y: x != y
        lhs = all(any(R(x, y) for y in D) for x in D)
        rhs = any(all(R(x, y) for x in D) for y in D)
        assert lhs is True and rhs is False
    # Specifically on positive integers truncated with successor witness:
    for M in (10, 50):
        # For every x in 1..M, y = x+1 > x
        assert all((x + 1) > x for x in range(1, M + 1))
        # No single y in 1..M satisfies y > x for all x in 1..M (fails at x = y)
        assert not any(all(y > x for x in range(1, M + 1)) for y in range(1, M + 1))
    print("[PASS] S03 Ex1b quantifier order non-equivalence verified.")


def verify_s04_neg_and_rename():
    # Negation crossing quantifiers
    for n in (2, 3):
        D = range(n)
        for A in all_unary_preds(n):
            assert (not all(A[x] for x in D)) == any(not A[x] for x in D)
            assert (not any(A[x] for x in D)) == all(not A[x] for x in D)
    print("[PASS] S04 Negation flip rules verified on |D|=2, 3.")

    # Variable capture trap: ∀x F(x) ∨ G(x)  !=  ∀x (F(x) ∨ G(x))
    # Explicit counterexample on D = {0, 1}: F = {0}, G = {0}, free x = 0
    F_ce = (True, False)
    G_ce = (True, False)
    x_free = 0
    orig_ce = all(F_ce[u] for u in (0, 1)) or G_ce[x_free]          # False or True = True
    wrong_ce = all(F_ce[u] or G_ce[u] for u in (0, 1))              # (T or T) and (F or F) = False
    assert orig_ce is True and wrong_ce is False, "Variable capture counterexample failed!"

    # Safe rename: ∀x F(x) ∨ G(x)  <=>  ∀u (F(u) ∨ G(x))
    for n in (2, 3):
        D = range(n)
        checked = 0
        for F in all_unary_preds(n):
            for G in all_unary_preds(n):
                for xf in D:
                    orig = all(F[u] for u in D) or G[xf]
                    safe = all(F[u] or G[xf] for u in D)
                    assert orig == safe
                    checked += 1
        print(f"[PASS] S04 Safe rename verified over all {checked} (F, G, free x) cases on |D|={n}.")


def verify_s05_prenex_ex2():
    # Ex 2: ∀x F(x) → ∃y (G(x,y) ∧ ¬H(y))
    # Step 1: ∀u F(u) → ∃y (G(x,y) ∧ ¬H(y))
    # Step 2a: ¬∀u F(u) ∨ ∃y (G(x,y) ∧ ¬H(y))
    # Step 2b: ∃u ¬F(u) ∨ ∃y (G(x,y) ∧ ¬H(y))
    # Step 3a: ∃u ∃y (¬F(u) ∨ (G(x,y) ∧ ¬H(y)))
    # Step 3b: ∃y ∃u (¬F(u) ∨ (G(x,y) ∧ ¬H(y)))
    for n in (2, 3):
        D = range(n)
        checked = 0
        for F in all_unary_preds(n):
            for H in all_unary_preds(n):
                for G_flat in all_binary_preds(n):
                    G = lambda a, b, gf=G_flat, sz=n: gf[a * sz + b]
                    for xf in D:
                        orig = imp(all(F[u] for u in D), any(G(xf, y) and (not H[y]) for y in D))
                        s1 = imp(all(F[u] for u in D), any(G(xf, y) and (not H[y]) for y in D))
                        s2a = (not all(F[u] for u in D)) or any(G(xf, y) and (not H[y]) for y in D)
                        s2b = any(not F[u] for u in D) or any(G(xf, y) and (not H[y]) for y in D)
                        s3a = any(any((not F[u]) or (G(xf, y) and (not H[y])) for y in D) for u in D)
                        s3b = any(any((not F[u]) or (G(xf, y) and (not H[y])) for u in D) for y in D)
                        assert orig == s1 == s2a == s2b == s3a == s3b
                        checked += 1
        print(f"[PASS] S05 Ex2 Prenex 3-step & non-uniqueness verified over all {checked} cases on |D|={n}.")


def verify_s07_quizzes():
    # Quiz 01: ¬∀x ∃y P(x,y) <=> ∃x ∀y ¬P(x,y)
    for n in (2, 3):
        D = range(n)
        checked = 0
        for P_flat in all_binary_preds(n):
            P = lambda a, b, pf=P_flat, sz=n: pf[a * sz + b]
            lhs = not all(any(P(x, y) for y in D) for x in D)
            rhs = any(all(not P(x, y) for y in D) for x in D)
            assert lhs == rhs
            checked += 1
        print(f"[PASS] S07 Quiz 01 verified over all {checked} interpretations on |D|={n}.")

    # Quiz 02: ∃x (S(x) ∧ C(x) ∧ P(x)) vs wrong ∃x (S(x) → (C(x) ∧ P(x)))
    D = [0, 1]  # 0=student who knows neither, 1=cat
    S = {0: True, 1: False}
    C = {0: False, 1: False}
    P = {0: False, 1: False}
    assert any(S[x] and C[x] and P[x] for x in D) is False
    assert any(imp(S[x], C[x] and P[x]) for x in D) is True
    print("[PASS] S07 Quiz 02 right vs wrong existential form verified.")

    # Quiz 03: ∀x P(x) → ∀x Q(x)
    # Rename -> ∀u P(u) → ∀v Q(v)
    # Elim → & push ¬ -> ∃u ¬P(u) ∨ ∀v Q(v)
    # Prenex 1 -> ∃u ∀v (¬P(u) ∨ Q(v))  [also ∃u ∀v (P(u) → Q(v))]
    # Prenex 2 -> ∀v ∃u (¬P(u) ∨ Q(v))
    # Refute naive wrong pull without rename: ∀x (P(x) → Q(x))
    for n in (2, 3):
        D = range(n)
        checked = 0
        wrong_disagrees = False
        for P in all_unary_preds(n):
            for Q in all_unary_preds(n):
                orig = imp(all(P[x] for x in D), all(Q[x] for x in D))
                mid = any(not P[u] for u in D) or all(Q[v] for v in D)
                pnf1 = any(all((not P[u]) or Q[v] for v in D) for u in D)
                pnf2 = all(any((not P[u]) or Q[v] for u in D) for v in D)
                pnf_imp = any(all(imp(P[u], Q[v]) for v in D) for u in D)
                assert orig == mid == pnf1 == pnf2 == pnf_imp
                wrong_naive = all(imp(P[x], Q[x]) for x in D)
                if wrong_naive != orig:
                    wrong_disagrees = True
                checked += 1
        assert wrong_disagrees, "Naive ∀x(P(x)→Q(x)) should disagree with ∀x P(x) → ∀x Q(x)"
        print(f"[PASS] S07 Quiz 03 verified over all {checked} interpretations on |D|={n} (naive wrong form refuted).")


if __name__ == "__main__":
    verify_s02_student_cat()
    verify_s03_symbolize_and_order()
    verify_s04_neg_and_rename()
    verify_s05_prenex_ex2()
    verify_s07_quizzes()
    print("\nALL EP03 FIRST-ORDER LOGIC CHECKS: 100% PASS")
