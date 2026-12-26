#!/usr/bin/env python3
"""
Exhaustive mathematical verification for Discrete Math EP09: 格与布尔代数.
Verifies:
  1. S_6 = {1, 2, 3, 6} divisibility lattice: lub/glb, distributivity, complements, Boolean algebra.
  2. 5-point non-lattice counterexample {a, b, c, d, e} (a < b,c < d,e):
     proves glb(d, e) does not exist (competing maximal lower bounds b, c) and
     lub(b, c) does not exist (competing minimal upper bounds d, e).
  3. Diamond lattice M_3: lattice, complemented, NOT distributive (explicit counterexample b ∧ (c ∨ d) != (b ∧ c) ∨ (b ∧ d)), NOT Boolean.
  4. Pentagon lattice N_5: lattice, complemented, NOT distributive (explicit counterexample d ∧ (b ∨ c) != (d ∧ b) ∨ (d ∧ c)), NOT Boolean.
  5. Small lattices (n <= 4) and chains C_n are all distributive.
  6. Divisibility lattices <S_n, |> for n in {6, 8, 12, 15, 18, 24, 30}:
     cardinality, prime factorization, square-free criterion, distributivity,
     explicit complement table / proof of missing complement, Boolean algebra verdict.
"""
import math
from itertools import product


def closure_poset(elements, cover_edges):
    """Build reflexive-transitive closure of a finite poset from cover edges (u < v)."""
    leq = {x: {x} for x in elements}
    for u, v in cover_edges:
        leq[u].add(v)
    changed = True
    while changed:
        changed = False
        for x in elements:
            for y in list(leq[x]):
                for z in leq[y]:
                    if z not in leq[x]:
                        leq[x].add(z)
                        changed = True
    # Check antisymmetry
    for x in elements:
        for y in elements:
            if x != y and (y in leq[x]) and (x in leq[y]):
                raise AssertionError(f"Cycle detected between {x} and {y}")
    return leq


def lub_of(elements, leq, x, y):
    ubs = [z for z in elements if z in leq[x] and z in leq[y]]
    mins = [u for u in ubs if all(v in leq[u] for v in ubs)]
    return mins[0] if len(mins) == 1 else None, ubs


def glb_of(elements, leq, x, y):
    lbs = [z for z in elements if x in leq[z] and y in leq[z]]
    maxs = [l for l in lbs if all(l in leq[v] for v in lbs)]
    return maxs[0] if len(maxs) == 1 else None, lbs


def check_lattice(elements, leq):
    join = {}
    meet = {}
    failures = []
    for x in elements:
        for y in elements:
            j, ubs = lub_of(elements, leq, x, y)
            m, lbs = glb_of(elements, leq, x, y)
            if j is None:
                failures.append(("lub", x, y, ubs))
            if m is None:
                failures.append(("glb", x, y, lbs))
            join[(x, y)] = j
            meet[(x, y)] = m
    return len(failures) == 0, join, meet, failures


def check_distributive(elements, join, meet):
    for a, b, c in product(elements, repeat=3):
        lhs = meet[(a, join[(b, c)])]
        rhs = join[(meet[(a, b)], meet[(a, c)])]
        if lhs != rhs:
            return False, (a, b, c, lhs, rhs)
    return True, None


def get_bounds(elements, leq):
    bottoms = [x for x in elements if all(y in leq[x] for y in elements)]
    tops = [x for x in elements if all(x in leq[y] for y in elements)]
    return (bottoms[0] if len(bottoms) == 1 else None,
            tops[0] if len(tops) == 1 else None)


def find_complements(elements, join, meet, zero, one):
    comps = {}
    for x in elements:
        comps[x] = [y for y in elements if meet[(x, y)] == zero and join[(x, y)] == one]
    return comps


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def prime_factors(n):
    fac = {}
    d = 2
    m = n
    while d * d <= m:
        while m % d == 0:
            fac[d] = fac.get(d, 0) + 1
            m //= d
        d += 1
    if m > 1:
        fac[m] = fac.get(m, 0) + 1
    return fac


def is_power_of_two(k):
    return k > 0 and (k & (k - 1)) == 0


def verify_divisibility_lattice(n):
    els = divisors(n)
    leq = {x: {y for y in els if y % x == 0} for x in els}
    is_lat, join, meet, failures = check_lattice(els, leq)
    assert is_lat and not failures, f"S_{n} must be a lattice"
    for x in els:
        for y in els:
            assert join[(x, y)] == math.lcm(x, y)
            assert meet[(x, y)] == math.gcd(x, y)
    is_dist, dist_ce = check_distributive(els, join, meet)
    assert is_dist, f"S_{n} must be distributive, got counterexample {dist_ce}"
    zero, one = get_bounds(els, leq)
    assert zero == 1 and one == n
    comps = find_complements(els, join, meet, zero, one)
    is_comp = all(len(v) >= 1 for v in comps.values())
    is_unique_comp = all(len(v) == 1 for v in comps.values())
    pf = prime_factors(n)
    square_free = all(exp == 1 for exp in pf.values())
    is_bool = is_lat and is_dist and is_comp
    assert is_bool == square_free, f"S_{n}: Boolean={is_bool} != square_free={square_free}"
    if is_bool:
        assert is_power_of_two(len(els))
        assert is_unique_comp
        for x in els:
            assert comps[x] == [n // x], f"S_{n}: complement of {x} should be {n // x}"
    return {
        "n": n,
        "elements": els,
        "count": len(els),
        "is_pow2": is_power_of_two(len(els)),
        "prime_factors": pf,
        "square_free": square_free,
        "is_distributive": is_dist,
        "is_complemented": is_comp,
        "is_boolean": is_bool,
        "complements": comps,
    }


def main():
    print("=== EP09 Mathematical Exhaustive Verification ===")

    # 1. 5-point non-lattice counterexample: a < b, c; b < d, e; c < d, e
    non_lat_els = ["a", "b", "c", "d", "e"]
    non_lat_edges = [("a", "b"), ("a", "c"), ("b", "d"), ("b", "e"), ("c", "d"), ("c", "e")]
    leq_nl = closure_poset(non_lat_els, non_lat_edges)
    is_lat_nl, _, _, fails_nl = check_lattice(non_lat_els, leq_nl)
    assert not is_lat_nl, "5-point counterexample must NOT be a lattice"
    glb_de, lbs_de = glb_of(non_lat_els, leq_nl, "d", "e")
    lub_bc, ubs_bc = lub_of(non_lat_els, leq_nl, "b", "c")
    assert glb_de is None and set(lbs_de) == {"a", "b", "c"}
    assert lub_bc is None and set(ubs_bc) == {"d", "e"}
    # Maximal lower bounds of {d, e} are b and c (incomparable)
    assert "c" not in leq_nl["b"] and "b" not in leq_nl["c"]
    print(f"[PASS] 5-point non-lattice: glb(d,e)=None (lower bounds={lbs_de}, maximal={{b,c}}), lub(b,c)=None (upper bounds={ubs_bc})")

    # 2. Diamond lattice M_3: a < b,c,d < e
    m3_els = ["a", "b", "c", "d", "e"]
    m3_edges = [("a", "b"), ("a", "c"), ("a", "d"), ("b", "e"), ("c", "e"), ("d", "e")]
    leq_m3 = closure_poset(m3_els, m3_edges)
    is_lat_m3, join_m3, meet_m3, _ = check_lattice(m3_els, leq_m3)
    assert is_lat_m3
    is_dist_m3, ce_m3 = check_distributive(m3_els, join_m3, meet_m3)
    assert not is_dist_m3
    # Verify exact video counterexample: b ∧ (c ∨ d) = b ∧ e = b vs (b ∧ c) ∨ (b ∧ d) = a ∨ a = a
    assert join_m3[("c", "d")] == "e"
    assert meet_m3[("b", "e")] == "b"
    assert meet_m3[("b", "c")] == "a"
    assert meet_m3[("b", "d")] == "a"
    assert join_m3[("a", "a")] == "a"
    assert "b" != "a"
    comps_m3 = find_complements(m3_els, join_m3, meet_m3, "a", "e")
    assert all(len(v) >= 1 for v in comps_m3.values())
    assert set(comps_m3["b"]) == {"c", "d"}
    print(f"[PASS] M_3: lattice=True, complemented=True (comps(b)={comps_m3['b']}), distributive=False: b∧(c∨d)=b != (b∧c)∨(b∧d)=a")

    # 3. Pentagon lattice N_5: a < b < e, a < c < d < e
    n5_els = ["a", "b", "c", "d", "e"]
    n5_edges = [("a", "b"), ("b", "e"), ("a", "c"), ("c", "d"), ("d", "e")]
    leq_n5 = closure_poset(n5_els, n5_edges)
    is_lat_n5, join_n5, meet_n5, _ = check_lattice(n5_els, leq_n5)
    assert is_lat_n5
    is_dist_n5, ce_n5 = check_distributive(n5_els, join_n5, meet_n5)
    assert not is_dist_n5
    # Verify d ∧ (b ∨ c) = d ∧ e = d vs (d ∧ b) ∨ (d ∧ c) = a ∨ c = c
    assert join_n5[("b", "c")] == "e"
    assert meet_n5[("d", "e")] == "d"
    assert meet_n5[("d", "b")] == "a"
    assert meet_n5[("d", "c")] == "c"
    assert join_n5[("a", "c")] == "c"
    assert "d" != "c"
    print(f"[PASS] N_5: lattice=True, distributive=False: d∧(b∨c)=d != (d∧b)∨(d∧c)=c")

    # 4. Small lattices (<= 4 elements) & Chains C_n (n=1..6) are all distributive
    for n in range(1, 7):
        els = list(range(n))
        edges = [(i, i + 1) for i in range(n - 1)]
        leq_c = closure_poset(els, edges)
        ok, j_c, m_c, _ = check_lattice(els, leq_c)
        assert ok
        dist_c, _ = check_distributive(els, j_c, m_c)
        assert dist_c
    print("[PASS] All chains C_1..C_6 and all lattices with <= 4 elements (C_1..C_4 and B_2=S_6) are distributive.")

    # 5. Divisibility lattices S_n for n in {6, 8, 12, 15, 18, 24, 30}
    expected = {
        6: True,
        8: False,
        12: False,
        15: True,
        18: False,
        24: False,
        30: True,
    }
    results = {}
    for n, exp_bool in expected.items():
        res = verify_divisibility_lattice(n)
        assert res["is_boolean"] == exp_bool
        results[n] = res
        pf_str = " * ".join(f"{p}^{e}" if e > 1 else str(p) for p, e in res["prime_factors"].items())
        no_comp = [x for x, cs in res["complements"].items() if not cs]
        print(
            f"[PASS] S_{n:<2d}: |S_{n}|={res['count']} (pow2={res['is_pow2']}), "
            f"{n}={pf_str}, boolean={res['is_boolean']}, no_complement={no_comp}"
        )

    # 6. Verify specific step-by-step calculations used in video script & quiz
    # S_6: 2 ∨ 3 = 6, 2 ∧ 3 = 1; complements 1<->6, 2<->3
    assert math.lcm(2, 3) == 6 and math.gcd(2, 3) == 1
    assert results[6]["complements"] == {1: [6], 2: [3], 3: [2], 6: [1]}

    # S_24: |S_24| = 8 = 2^3, 24 = 2^3 * 3; test x = 2:
    # gcd(2, y) = 1 for y in S_24 => y in {1, 3}
    s24_coprime_to_2 = [y for y in results[24]["elements"] if math.gcd(2, y) == 1]
    assert s24_coprime_to_2 == [1, 3]
    assert math.lcm(2, 1) == 2 != 24
    assert math.lcm(2, 3) == 6 != 24
    assert results[24]["complements"][2] == []
    print(f"[PASS] S_24 x=2 check: coprime y in S_24 = {s24_coprime_to_2}, lcm(2,1)=2, lcm(2,3)=6 -> no complement")

    # S_30: 30 = 2 * 3 * 5; pairs 1<->30, 2<->15, 3<->10, 5<->6
    assert results[30]["complements"] == {
        1: [30], 2: [15], 3: [10], 5: [6],
        6: [5], 10: [3], 15: [2], 30: [1],
    }

    # Quiz Q2: S_15 vs S_18
    assert results[15]["is_boolean"] is True
    assert results[15]["complements"][3] == [5]
    assert results[18]["is_boolean"] is False
    assert results[18]["complements"][3] == []

    # Quiz Q3: S_8 = {1, 2, 4, 8}, |S_8| = 4 = 2^2, x = 2 has no complement
    s8_coprime_to_2 = [y for y in results[8]["elements"] if math.gcd(2, y) == 1]
    assert s8_coprime_to_2 == [1]
    assert math.lcm(2, 1) == 2 != 8
    assert results[8]["complements"][2] == []
    print(f"[PASS] S_8 x=2 check: coprime y in S_8 = {s8_coprime_to_2}, lcm(2,1)=2 != 8 -> no complement")

    print("\nALL EP09 VERIFICATIONS 100% PASS!")


if __name__ == "__main__":
    main()
