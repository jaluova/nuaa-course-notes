#!/usr/bin/env python3
"""
Mathematical Verification Script for Discrete Math EP11:
《格的代数证明与有限布尔代数同构》
Programmatically verifies:
  1. Equivalent order identities, squeeze laws, monotonicity, and BOTH distributive inequalities
     on non-distributive lattices (M3, N5) and Boolean lattice S30.
  2. S30 (30 = 2*3*5) and S105 (105 = 3*5*7): all divisors, Hasse covering edges (12 cube edges),
     complements, full 8x8 isomorphism preservation for meet/join/complement.
  3. Sub-Boolean algebra checks for B1={1,2,15,30}, B2={1,2,3,30}, and Quiz Q1 B={1,5,6,30}.
  4. Quiz Q3 exact calculations on S105.
"""
from itertools import product
import math


def divisors(n: int) -> list[int]:
    return [d for d in range(1, n + 1) if n % d == 0]


def hasse_edges_div(elems: list[int]) -> list[tuple[int, int]]:
    edges = []
    for x in elems:
        for y in elems:
            if x < y and y % x == 0:
                # y covers x iff no z with x < z < y and x|z|y
                if not any(x < z < y and z % x == 0 and y % z == 0 for z in elems):
                    edges.append((x, y))
    return edges


def check_sub_boolean(n: int, subset: set[int]) -> tuple[bool, list[str]]:
    reasons = []
    if 1 not in subset:
        reasons.append("missing bottom 1")
    if n not in subset:
        reasons.append(f"missing top {n}")
    for x in sorted(subset):
        comp = n // x
        if comp not in subset:
            reasons.append(f"complement {x}' = {comp} not in subset")
    for x in sorted(subset):
        for y in sorted(subset):
            g = math.gcd(x, y)
            l = math.lcm(x, y)
            if g not in subset:
                reasons.append(f"gcd({x},{y}) = {g} not in subset")
            if l not in subset:
                reasons.append(f"lcm({x},{y}) = {l} not in subset")
    return (len(reasons) == 0), reasons


def verify_divisibility_boolean_algebra(n: int, primes: tuple[int, int, int]):
    p1, p2, p3 = primes
    assert p1 * p2 * p3 == n
    elems = divisors(n)
    assert len(elems) == 8, f"Expected 8 divisors for {n}, got {elems}"

    edges = hasse_edges_div(elems)
    assert len(edges) == 12, f"Expected 12 cube edges for S_{n}, got {len(edges)}: {edges}"

    # Verify complements x' = n // x
    for x in elems:
        xc = n // x
        assert math.gcd(x, xc) == 1 and math.lcm(x, xc) == n

    # Isomorphism f: S_n -> P({a, b, c})
    labels = ("a", "b", "c")
    full = frozenset(labels)

    def f(x: int) -> frozenset[str]:
        s = set()
        for p, lab in zip(primes, labels):
            if x % p == 0:
                s.add(lab)
        return frozenset(s)

    images = [f(x) for x in elems]
    assert len(set(images)) == 8, "f is not bijective!"

    # Check all 8x8 pairs for meet & join, and all 8 for complement
    for x in elems:
        assert f(n // x) == full - f(x), f"Complement failed at x={x}"
        for y in elems:
            g = math.gcd(x, y)
            l = math.lcm(x, y)
            assert f(g) == (f(x) & f(y)), f"Meet failed at ({x},{y})"
            assert f(l) == (f(x) | f(y)), f"Join failed at ({x},{y})"

    print(f"[PASS] S_{n} = {elems} | 12 cube edges | bijection + 64/64 meet/join + 8/8 complement verified.")
    return elems, edges, f


class FiniteLattice:
    def __init__(self, name: str, elems: list, leq_fn):
        self.name = name
        self.elems = elems
        self.leq = leq_fn
        self.meet_tbl = {}
        self.join_tbl = {}
        for x in elems:
            for y in elems:
                lbs = [z for z in elems if leq_fn(z, x) and leq_fn(z, y)]
                glb = [z for z in lbs if all(leq_fn(w, z) for w in lbs)]
                assert len(glb) == 1, f"{name}: no unique glb for ({x},{y})"
                self.meet_tbl[(x, y)] = glb[0]

                ubs = [z for z in elems if leq_fn(x, z) and leq_fn(y, z)]
                lub = [z for z in ubs if all(leq_fn(z, w) for w in ubs)]
                assert len(lub) == 1, f"{name}: no unique lub for ({x},{y})"
                self.join_tbl[(x, y)] = lub[0]

    def meet(self, x, y):
        return self.meet_tbl[(x, y)]

    def join(self, x, y):
        return self.join_tbl[(x, y)]


def build_M3() -> FiniteLattice:
    elems = ["0", "a", "b", "c", "1"]
    def leq(x, y):
        return x == y or x == "0" or y == "1"
    return FiniteLattice("M3", elems, leq)


def build_N5() -> FiniteLattice:
    elems = ["0", "a", "b", "c", "1"]
    # 0 < a < c < 1, 0 < b < 1
    def leq(x, y):
        if x == y or x == "0" or y == "1":
            return True
        return x == "a" and y == "c"
    return FiniteLattice("N5", elems, leq)


def build_S30_lattice() -> FiniteLattice:
    elems = divisors(30)
    return FiniteLattice("S30", elems, lambda x, y: y % x == 0)


def verify_lattice_laws(L: FiniteLattice, expect_non_distributive: bool = False):
    elems = L.elems
    # 1. Equivalent order conditions
    for a, b in product(elems, repeat=2):
        c1 = L.leq(a, b)
        c2 = L.meet(a, b) == a
        c3 = L.join(a, b) == b
        assert c1 == c2 == c3, f"{L.name}: order equivalence failed for ({a},{b})"

    # 2. Squeeze laws
    for x, y, z in product(elems, repeat=3):
        assert L.leq(x, L.meet(y, z)) == (L.leq(x, y) and L.leq(x, z))
        assert L.leq(L.join(x, y), z) == (L.leq(x, z) and L.leq(y, z))

    # 3. Monotonicity (order preservation)
    for a, b, c, d in product(elems, repeat=4):
        if L.leq(a, b) and L.leq(c, d):
            assert L.leq(L.meet(a, c), L.meet(b, d))
            assert L.leq(L.join(a, c), L.join(b, d))

    # 4. Distributive inequalities (both primal & dual)
    strict_primal = 0
    strict_dual = 0
    for a, b, c in product(elems, repeat=3):
        lhs1 = L.join(L.meet(a, b), L.meet(a, c))
        rhs1 = L.meet(a, L.join(b, c))
        assert L.leq(lhs1, rhs1), f"{L.name}: primal dist ineq failed at ({a},{b},{c})"
        if lhs1 != rhs1:
            strict_primal += 1

        lhs2 = L.join(a, L.meet(b, c))
        rhs2 = L.meet(L.join(a, b), L.join(a, c))
        assert L.leq(lhs2, rhs2), f"{L.name}: dual dist ineq failed at ({a},{b},{c})"
        if lhs2 != rhs2:
            strict_dual += 1

    if expect_non_distributive:
        assert strict_primal > 0 and strict_dual > 0, f"{L.name} should be non-distributive!"
    else:
        assert strict_primal == 0 and strict_dual == 0, f"{L.name} should be distributive!"

    print(
        f"[PASS] Lattice {L.name:3s} (|L|={len(elems)}): order equiv, squeeze laws, monotonicity, "
        f"both dist ineq 100% hold (strict primal={strict_primal}, strict dual={strict_dual})."
    )


def main():
    print("=== EP11 Mathematical Programmatic Verification ===")
    # Part 1: Lattice laws on M3, N5, S30
    verify_lattice_laws(build_M3(), expect_non_distributive=True)
    verify_lattice_laws(build_N5(), expect_non_distributive=True)
    verify_lattice_laws(build_S30_lattice(), expect_non_distributive=False)

    # Part 2: Boolean algebra isomorphisms S30 & S105
    _, edges30, f30 = verify_divisibility_boolean_algebra(30, (2, 3, 5))
    _, edges105, f105 = verify_divisibility_boolean_algebra(105, (3, 5, 7))

    # Verify explicit S30 mapping table
    expected_f30 = {
        1: frozenset(),
        2: frozenset({"a"}),
        3: frozenset({"b"}),
        5: frozenset({"c"}),
        6: frozenset({"a", "b"}),
        10: frozenset({"a", "c"}),
        15: frozenset({"b", "c"}),
        30: frozenset({"a", "b", "c"}),
    }
    for k, v in expected_f30.items():
        assert f30(k) == v, f"S30 mapping mismatch at {k}"
    print("[PASS] S30 explicit 8-element switch mapping verified.")

    # Part 3: Sub-Boolean algebra checks
    b1_ok, b1_reasons = check_sub_boolean(30, {1, 2, 15, 30})
    assert b1_ok, f"B1 should be sub-Boolean algebra: {b1_reasons}"
    print("[PASS] B1 = {1, 2, 15, 30} is a valid sub-Boolean algebra of S30.")

    b2_ok, b2_reasons = check_sub_boolean(30, {1, 2, 3, 30})
    assert not b2_ok, "B2 should NOT be a sub-Boolean algebra"
    assert any("lcm(2,3) = 6" in r for r in b2_reasons)
    assert any("2' = 15" in r for r in b2_reasons)
    print(f"[PASS] B2 = {{1, 2, 3, 30}} rejected as expected: {b2_reasons}")

    # Quiz Q1 check: 10' in S30 and B = {1, 5, 6, 30}
    assert 30 // 10 == 3 and math.gcd(10, 3) == 1 and math.lcm(10, 3) == 30
    q1_ok, q1_reasons = check_sub_boolean(30, {1, 5, 6, 30})
    assert q1_ok, f"Quiz Q1 B should be sub-Boolean algebra: {q1_reasons}"
    print("[PASS] Quiz Q1: 10' = 3 in S30; B = {1, 5, 6, 30} is a valid sub-Boolean algebra.")

    # Quiz Q3 check on S105
    assert f105(15) == frozenset({"a", "b"})
    assert f105(21) == frozenset({"a", "c"})
    g15_21 = math.gcd(15, 21)
    assert g15_21 == 3
    assert f105(g15_21) == frozenset({"a"}) == (f105(15) & f105(21))
    print(f"[PASS] Quiz Q3 (S105): f(15)={{a,b}}, f(21)={{a,c}}, 15∧21=gcd(15,21)={g15_21}, f(3)={{a}}=f(15)∩f(21).")
    print("\nALL EP11 MATHEMATICAL CHECKS: 100% PASS")


if __name__ == "__main__":
    main()
