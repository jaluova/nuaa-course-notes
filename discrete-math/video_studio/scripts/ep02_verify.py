#!/usr/bin/env python3
"""
Programmatic truth-table verifier for Discrete Math EP02:
命题逻辑推理证明：盯紧单文字，一步步推到底 (Natural Deduction System P).
Verifies:
  1. Core inference rules (MP, MT, DS, Simplification, Addition, De Morgan, CP)
  2. Example 1 (Direct Proof): step-by-step soundness & overall validity
  3. Two classic fallacies (Affirming the Consequent & Denying the Antecedent) with counterexamples
  4. Example 2 (CP Rule + Word Problem): step-by-step soundness & overall validity
  5. Closing 3 tiered quiz problems: every step & answer verified 100%
"""
import itertools


def imp(a: bool, b: bool) -> bool:
    return (not a) or b


def check_tautology(name: str, vars_list: list[str], fn) -> None:
    for bits in itertools.product([False, True], repeat=len(vars_list)):
        env = dict(zip(vars_list, bits))
        if not fn(env):
            raise AssertionError(f"[FAIL] {name} failed at {env}")
    print(f"[PASS] {name} (all {2**len(vars_list)} valuations)")


def check_fallacy(name: str, vars_list: list[str], fn) -> dict:
    counterexamples = []
    for bits in itertools.product([False, True], repeat=len(vars_list)):
        env = dict(zip(vars_list, bits))
        if not fn(env):
            counterexamples.append(env)
    if not counterexamples:
        raise AssertionError(f"[FAIL] Expected fallacy {name} to have a counterexample!")
    print(f"[PASS] {name} is INVALID (counterexample: {counterexamples[0]})")
    return counterexamples[0]


def main() -> None:
    print("=== 1. Core Inference Rules & Equivalences ===")
    check_tautology("MP: ((A -> B) & A) -> B", ["A", "B"],
                    lambda e: imp(imp(e["A"], e["B"]) and e["A"], e["B"]))
    check_tautology("MT: ((A -> B) & ~B) -> ~A", ["A", "B"],
                    lambda e: imp(imp(e["A"], e["B"]) and (not e["B"]), not e["A"]))
    check_tautology("DS: ((A | B) & ~A) -> B", ["A", "B"],
                    lambda e: imp((e["A"] or e["B"]) and (not e["A"]), e["B"]))
    check_tautology("DS (right): ((A | B) & ~B) -> A", ["A", "B"],
                    lambda e: imp((e["A"] or e["B"]) and (not e["B"]), e["A"]))
    check_tautology("Simplification: (A & B) -> A and B", ["A", "B"],
                    lambda e: imp(e["A"] and e["B"], e["A"]) and imp(e["A"] and e["B"], e["B"]))
    check_tautology("Addition: A -> (A | B)", ["A", "B"],
                    lambda e: imp(e["A"], e["A"] or e["B"]))
    check_tautology("De Morgan: ~(A & B) <-> (~A | ~B)", ["A", "B"],
                    lambda e: (not (e["A"] and e["B"])) == ((not e["A"]) or (not e["B"])))
    check_tautology("CP Deduction Theorem: ((P & C) -> D) <-> (P -> (C -> D))", ["P", "C", "D"],
                    lambda e: imp(e["P"] and e["C"], e["D"]) == imp(e["P"], imp(e["C"], e["D"])))

    print("\n=== 2. Example 1 (Direct Proof): (~y | z) & ~z, x -> y, ~(~x & w) |= ~w ===")
    v1 = ["x", "y", "z", "w"]
    p1_1 = lambda e: ((not e["y"]) or e["z"]) and (not e["z"])
    p1_2 = lambda e: imp(e["x"], e["y"])
    p1_3 = lambda e: not ((not e["x"]) and e["w"])
    # Step-by-step entailment
    s2 = lambda e: not e["z"]
    s3 = lambda e: (not e["y"]) or e["z"]
    s4 = lambda e: not e["y"]
    s6 = lambda e: not e["x"]
    s8 = lambda e: e["x"] or (not e["w"])
    s9 = lambda e: not e["w"]

    check_tautology("Ex1 Step 1->2 (Simp): ((~y|z)&~z) -> ~z", v1, lambda e: imp(p1_1(e), s2(e)))
    check_tautology("Ex1 Step 1->3 (Simp): ((~y|z)&~z) -> (~y|z)", v1, lambda e: imp(p1_1(e), s3(e)))
    check_tautology("Ex1 Step 2,3->4 (DS): (~z & (~y|z)) -> ~y", v1, lambda e: imp(s2(e) and s3(e), s4(e)))
    check_tautology("Ex1 Step 4,5->6 (MT): (~y & (x->y)) -> ~x", v1, lambda e: imp(s4(e) and p1_2(e), s6(e)))
    check_tautology("Ex1 Step 7<->8 (De Morgan + DN): ~(~x & w) <-> (x | ~w)", v1, lambda e: p1_3(e) == s8(e))
    check_tautology("Ex1 Step 6,8->9 (DS): (~x & (x | ~w)) -> ~w", v1, lambda e: imp(s6(e) and s8(e), s9(e)))
    check_tautology("Ex1 Overall: Premises -> ~w", v1,
                    lambda e: imp(p1_1(e) and p1_2(e) and p1_3(e), s9(e)))

    print("\n=== 3. Two Classic Fallacies (Counterexamples) ===")
    ce1 = check_fallacy("Pitfall 1 (Affirming Consequent): ((A->B) & B) -> A", ["A", "B"],
                        lambda e: imp(imp(e["A"], e["B"]) and e["B"], e["A"]))
    assert ce1 == {"A": False, "B": True}
    ce2 = check_fallacy("Pitfall 2 (Denying Antecedent): ((A->B) & ~A) -> ~B", ["A", "B"],
                        lambda e: imp(imp(e["A"], e["B"]) and (not e["A"]), not e["B"]))
    assert ce2 == {"A": False, "B": True}

    print("\n=== 4. Example 2 (CP + Word Problem): (p|q)->(r&s), (r|s)->t |= p->t ===")
    v2 = ["p", "q", "r", "s", "t"]
    p2_1 = lambda e: imp(e["p"] or e["q"], e["r"] and e["s"])
    p2_2 = lambda e: imp(e["r"] or e["s"], e["t"])
    # Under CP additional premise p:
    c1 = lambda e: e["p"]
    c2 = lambda e: e["p"] or e["q"]
    c4 = lambda e: e["r"] and e["s"]
    c5 = lambda e: e["r"]
    c6 = lambda e: e["r"] or e["s"]
    c8 = lambda e: e["t"]

    check_tautology("Ex2 Step 1->2 (Add): p -> (p|q)", v2, lambda e: imp(c1(e), c2(e)))
    check_tautology("Ex2 Step 2,3->4 (MP): ((p|q) & ((p|q)->(r&s))) -> (r&s)", v2,
                    lambda e: imp(c2(e) and p2_1(e), c4(e)))
    check_tautology("Ex2 Step 4->5 (Simp): (r&s) -> r", v2, lambda e: imp(c4(e), c5(e)))
    check_tautology("Ex2 Step 5->6 (Add): r -> (r|s)", v2, lambda e: imp(c5(e), c6(e)))
    check_tautology("Ex2 Step 6,7->8 (MP): ((r|s) & ((r|s)->t)) -> t", v2,
                    lambda e: imp(c6(e) and p2_2(e), c8(e)))
    check_tautology("Ex2 Overall (CP): Premises -> (p -> t)", v2,
                    lambda e: imp(p2_1(e) and p2_2(e), imp(e["p"], e["t"])))

    print("\n=== 5. Closing 3 Tiered Quiz Problems ===")
    # Quiz 01
    check_tautology("Quiz 01a: ((p->q) & ~q) -> ~p", ["p", "q"],
                    lambda e: imp(imp(e["p"], e["q"]) and (not e["q"]), not e["p"]))
    ce_q1 = check_fallacy("Quiz 01b: ((p->q) & q) -> p", ["p", "q"],
                          lambda e: imp(imp(e["p"], e["q"]) and e["q"], e["p"]))
    assert ce_q1 == {"p": False, "q": True}

    # Quiz 02: p->(q->r), p, ~r |= ~q
    v_q2 = ["p", "q", "r"]
    q2_p1 = lambda e: imp(e["p"], imp(e["q"], e["r"]))
    q2_p2 = lambda e: e["p"]
    q2_p3 = lambda e: not e["r"]
    q2_s3 = lambda e: imp(e["q"], e["r"])
    q2_s5 = lambda e: not e["q"]
    check_tautology("Quiz 02 Step 1,2->3 (MP)", v_q2, lambda e: imp(q2_p1(e) and q2_p2(e), q2_s3(e)))
    check_tautology("Quiz 02 Step 3,4->5 (MT)", v_q2, lambda e: imp(q2_s3(e) and q2_p3(e), q2_s5(e)))
    check_tautology("Quiz 02 Overall", v_q2, lambda e: imp(q2_p1(e) and q2_p2(e) and q2_p3(e), q2_s5(e)))

    # Quiz 03: p->(q|r), q->s, ~r |= p->s (via CP)
    v_q3 = ["p", "q", "r", "s"]
    q3_p1 = lambda e: imp(e["p"], e["q"] or e["r"])
    q3_p2 = lambda e: imp(e["q"], e["s"])
    q3_p3 = lambda e: not e["r"]
    q3_c3 = lambda e: e["q"] or e["r"]
    q3_c5 = lambda e: e["q"]
    q3_c7 = lambda e: e["s"]
    check_tautology("Quiz 03 Step 1,2->3 (MP)", v_q3, lambda e: imp(e["p"] and q3_p1(e), q3_c3(e)))
    check_tautology("Quiz 03 Step 3,4->5 (DS)", v_q3, lambda e: imp(q3_c3(e) and q3_p3(e), q3_c5(e)))
    check_tautology("Quiz 03 Step 5,6->7 (MP)", v_q3, lambda e: imp(q3_c5(e) and q3_p2(e), q3_c7(e)))
    check_tautology("Quiz 03 Overall (CP)", v_q3,
                    lambda e: imp(q3_p1(e) and q3_p2(e) and q3_p3(e), imp(e["p"], e["s"])))

    print("\nALL EP02 MATHEMATICAL CHECKS PASSED 100%!")


if __name__ == "__main__":
    main()
