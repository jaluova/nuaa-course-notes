#!/usr/bin/env python3
"""
Programmatic Mathematical Verification for Discrete Math EP16:
一阶逻辑造反例与归谬法推理 (First-Order Logic Counterexamples & Reductio ad Absurdum).
Verifies every formula, quantifier expansion, counterexample, 9-step proof, and all 3 quizzes.
"""
import itertools


def imp(a: int, b: int) -> int:
    return int((not a) or b)


def verify_s02_expansion():
    D = ("a", "b")
    for vals in itertools.product([0, 1], repeat=2):
        A = dict(zip(D, vals))
        lhs_all = int(all(A[x] for x in D))
        rhs_all = int(A["a"] and A["b"])
        assert lhs_all == rhs_all
        lhs_ex = int(any(A[x] for x in D))
        rhs_ex = int(A["a"] or A["b"])
        assert lhs_ex == rhs_ex
    print("[PASS] S02: Finite domain D={a,b} quantifier elimination verified over all 4 valuations.")


def verify_s03_counterexample():
    D = ("a", "b")
    # Diagonal mismatch assignment
    P = {"a": 1, "b": 0}
    Q = {"a": 0, "b": 1}

    # Main formula: exists x (P(x) /\ Q(x)) vs (exists x P(x)) /\ (exists x Q(x))
    lhs_main = int(any(P[x] and Q[x] for x in D))
    lhs_exp = int((P["a"] and Q["a"]) or (P["b"] and Q["b"]))
    rhs_main = int(any(P[x] for x in D) and any(Q[x] for x in D))
    rhs_exp = int((P["a"] or P["b"]) and (Q["a"] or Q["b"]))
    assert lhs_main == lhs_exp == 0
    assert rhs_main == rhs_exp == 1
    assert lhs_main != rhs_main

    # Dual formula (mnemonic): forall x (P(x) \/ Q(x)) vs (forall x P(x)) \/ (forall x Q(x))
    lhs_dual = int(all(P[x] or Q[x] for x in D))
    rhs_dual = int(all(P[x] for x in D) or all(Q[x] for x in D))
    assert lhs_dual == 1
    assert rhs_dual == 0
    assert lhs_dual != rhs_dual

    print("[PASS] S03: Diagonal mismatch (P=(1,0), Q=(0,1)) disproves both exists-over-AND (0 vs 1) and forall-over-OR (1 vs 0).")


def verify_s04_binary_quant():
    D = (0, 1)
    # Identity relation R(x, y) := (x == y)
    R = {(x, y): int(x == y) for x in D for y in D}
    assert R == {(0, 0): 1, (0, 1): 0, (1, 0): 0, (1, 1): 1}

    lhs = int(all(any(R[(x, y)] for y in D) for x in D))  # forall x exists y R(x, y)
    rhs = int(any(all(R[(x, y)] for x in D) for y in D))  # exists y forall x R(x, y)
    lhs_exp = int((R[(0, 0)] or R[(0, 1)]) and (R[(1, 0)] or R[(1, 1)]))
    rhs_exp = int((R[(0, 0)] and R[(1, 0)]) or (R[(0, 1)] and R[(1, 1)]))
    assert lhs == lhs_exp == 1
    assert rhs == rhs_exp == 0
    assert lhs != rhs
    print("[PASS] S04: Identity matrix R(x,y):(x=y) on D={0,1} yields forall x exists y = 1, exists y forall x = 0.")


def verify_s05_reductio():
    # Premises: p->q, q->r, ~r\/s, ~s  |=  ~p
    # 1. Semantic validity check over all 16 truth assignments
    sat_premises = 0
    sat_with_neg_conc = 0
    for p, q, r, s in itertools.product([0, 1], repeat=4):
        pr1 = imp(p, q)
        pr2 = imp(q, r)
        pr3 = int((not r) or s)
        pr4 = int(not s)
        all_pr = pr1 and pr2 and pr3 and pr4
        if all_pr:
            sat_premises += 1
            assert (not p), f"Counterexample found: {(p, q, r, s)}"
        if all_pr and p:  # Adding assumed ~(~p) == p
            sat_with_neg_conc += 1
    assert sat_premises > 0, "Premises should be satisfiable"
    assert sat_with_neg_conc == 0, "Premises + p must be unsatisfiable (contradiction)"

    # 2. Step-by-step soundness check for all 9 steps
    for p, q, r, s in itertools.product([0, 1], repeat=4):
        s1 = p                         # Additional premise ~(~p) == p
        s2 = imp(p, q)                 # Premise
        s3 = q                         # MP(1, 2)
        s4 = imp(q, r)                 # Premise
        s5 = r                         # MP(3, 4)
        s6 = int((not r) or s)         # Premise
        s7 = s                         # DS(5, 6)
        s8 = int(not s)                # Premise
        s9 = int(s and (not s))        # Conj(7, 8)
        if s1 and s2:
            assert s3 == 1
        if s3 and s4:
            assert s5 == 1
        if s5 and s6:
            assert s7 == 1
        if s1 and s2 and s4 and s6 and s8:
            assert s9 == 1  # vacuous since premises+p unsatisfiable
        assert s9 == 0      # s /\ ~s is always false (contradiction)

    print(f"[PASS] S05: 9-step Reductio proof verified ({sat_premises} valid models, 0 models with p; s /\\ ~s == 0).")


def verify_s06_quizzes():
    D = (1, 2)
    # Quiz 1: forall x (P(x) -> Q(x)) == (P(1)->Q(1)) /\ (P(2)->Q(2))
    for vals in itertools.product([0, 1], repeat=4):
        P = {1: vals[0], 2: vals[1]}
        Q = {1: vals[2], 2: vals[3]}
        lhs = int(all(imp(P[x], Q[x]) for x in D))
        rhs = int(imp(P[1], Q[1]) and imp(P[2], Q[2]))
        rhs_alt = int(((not P[1]) or Q[1]) and ((not P[2]) or Q[2]))
        assert lhs == rhs == rhs_alt

    # Quiz 2: forall x P(x) -> forall x Q(x) vs forall x (P(x) -> Q(x)) on D={1,2}
    P = {1: 1, 2: 0}
    Q = {1: 0, 2: 1}
    lhs_q2 = imp(int(all(P[x] for x in D)), int(all(Q[x] for x in D)))
    rhs_q2 = int(all(imp(P[x], Q[x]) for x in D))
    assert lhs_q2 == 1, f"Expected 1, got {lhs_q2}"
    assert rhs_q2 == 0, f"Expected 0, got {rhs_q2}"
    assert lhs_q2 != rhs_q2

    # Also list all valid counterexample assignments on D={1,2}
    ce_count = 0
    for vals in itertools.product([0, 1], repeat=4):
        Pv = {1: vals[0], 2: vals[1]}
        Qv = {1: vals[2], 2: vals[3]}
        l = imp(int(all(Pv[x] for x in D)), int(all(Qv[x] for x in D)))
        r = int(all(imp(Pv[x], Qv[x]) for x in D))
        if l != r:
            ce_count += 1
    assert ce_count == 4  # Exact count of counterexamples out of 16

    # Quiz 3: Premises p->q, q->~p |= ~p via reductio
    valid_models = 0
    contradiction_models = 0
    for p, q in itertools.product([0, 1], repeat=2):
        pr1 = imp(p, q)
        pr2 = imp(q, int(not p))
        if pr1 and pr2:
            valid_models += 1
            assert (not p)
        if pr1 and pr2 and p:
            contradiction_models += 1
    assert valid_models == 2 and contradiction_models == 0

    print(f"[PASS] S06 Quizzes: Q1 expansion OK; Q2 diagonal (1,0)/(0,1) gives 1 vs 0 ({ce_count}/16 counterexamples); Q3 reductio OK.")


def main():
    verify_s02_expansion()
    verify_s03_counterexample()
    verify_s04_binary_quant()
    verify_s05_reductio()
    verify_s06_quizzes()
    print("=== ALL EP16 MATHEMATICAL CHECKS PASSED (100%) ===")


if __name__ == "__main__":
    main()
