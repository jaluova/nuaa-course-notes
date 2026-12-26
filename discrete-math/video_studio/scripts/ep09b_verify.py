#!/usr/bin/env python3
"""
100% Automated Mathematical Verification for Discrete Math EP09 Bonus (ep09b):
《哈斯图怎么一眼判是不是「格」？》
Verifies all 8 posets featured in the episode:
  1. 4-point diamond {a,b,c,d} (Lattice)
  2. 4-point double-top {a,b,c,d} (Non-lattice: missing unique top)
  3. 6-point bowtie {a,b,c,d,e,f} (Non-lattice: has top f and bottom a, but no lub{b,c} / glb{d,e})
  4. Surgery A: 7-point double-diamond (adding center m) (Lattice)
  5. Surgery B: 6-point bowtie minus edge c-d (Lattice)
  6. Quiz 1: 4-point double-bottom {a,b,c,d} (Non-lattice: missing unique bottom)
  7. Quiz 2: 5-point pentagon N_5 {a,b,c,d,e} (Lattice, non-distributive)
  8. Quiz 3: <{1,2,3,12,18,36}, |> (Non-lattice, isomorphic to 6-point bowtie)
"""
from itertools import combinations


def transitive_reflexive_closure(nodes, cover_edges):
    """Build partial order relation <= from directed Hasse cover edges (u < v)."""
    le = {(x, x) for x in nodes}
    adj = {x: set() for x in nodes}
    for u, v in cover_edges:
        assert u in nodes and v in nodes, f"Unknown node in edge {(u, v)}"
        adj[u].add(v)
    for start in nodes:
        stack = [start]
        seen = {start}
        while stack:
            cur = stack.pop()
            for nxt in adj[cur]:
                if nxt not in seen:
                    seen.add(nxt)
                    le.add((start, nxt))
                    stack.append(nxt)
    return le


def verify_poset_axioms(nodes, le):
    # Reflexive
    for x in nodes:
        assert (x, x) in le, f"Not reflexive at {x}"
    # Antisymmetric
    for x in nodes:
        for y in nodes:
            if x != y and (x, y) in le and (y, x) in le:
                raise AssertionError(f"Not antisymmetric: {x} <= {y} and {y} <= {x}")
    # Transitive
    for x in nodes:
        for y in nodes:
            if (x, y) not in le:
                continue
            for z in nodes:
                if (y, z) in le:
                    assert (x, z) in le, f"Not transitive: {x}<={y}<={z}"


def compute_hasse_covers(nodes, le):
    """Extract exact Hasse cover edges from a partial order <=."""
    covers = set()
    for u in nodes:
        for v in nodes:
            if u == v or (u, v) not in le:
                continue
            # Check if there exists w with u < w < v
            has_mid = any(
                w != u and w != v and (u, w) in le and (w, v) in le
                for w in nodes
            )
            if not has_mid:
                covers.add((u, v))
    return covers


def analyze_poset(name, nodes, le, expected_covers=None):
    verify_poset_axioms(nodes, le)
    covers = compute_hasse_covers(nodes, le)
    if expected_covers is not None:
        exp_set = set(expected_covers)
        assert covers == exp_set, f"[{name}] Cover edge mismatch!\n  got={sorted(covers)}\n  exp={sorted(exp_set)}"

    # Greatest (top) and least (bottom) elements
    tops = [x for x in nodes if all((y, x) in le for y in nodes)]
    bottoms = [x for x in nodes if all((x, y) in le for y in nodes)]
    maximals = [x for x in nodes if not any(y != x and (x, y) in le for y in nodes)]
    minimals = [x for x in nodes if not any(y != x and (y, x) in le for y in nodes)]

    def upper_bounds(a, b):
        return [u for u in nodes if (a, u) in le and (b, u) in le]

    def lower_bounds(a, b):
        return [l for l in nodes if (l, a) in le and (l, b) in le]

    def lub(a, b):
        ubs = upper_bounds(a, b)
        # Least element among ubs
        cands = [u for u in ubs if all((u, w) in le for w in ubs)]
        return cands[0] if len(cands) == 1 else None

    def glb(a, b):
        lbs = lower_bounds(a, b)
        # Greatest element among lbs
        cands = [l for l in lbs if all((w, l) in le for w in lbs)]
        return cands[0] if len(cands) == 1 else None

    missing_lub = []
    missing_glb = []
    for a, b in combinations(nodes, 2):
        if lub(a, b) is None:
            missing_lub.append((a, b, upper_bounds(a, b)))
        if glb(a, b) is None:
            missing_glb.append((a, b, lower_bounds(a, b)))

    is_lattice = (len(missing_lub) == 0) and (len(missing_glb) == 0)
    return {
        "name": name,
        "nodes": nodes,
        "covers": sorted(covers),
        "tops": tops,
        "bottoms": bottoms,
        "maximals": maximals,
        "minimals": minimals,
        "is_lattice": is_lattice,
        "missing_lub": missing_lub,
        "missing_glb": missing_glb,
        "lub": lub,
        "glb": glb,
        "upper_bounds": upper_bounds,
        "lower_bounds": lower_bounds,
    }


def main():
    # 1. 4-point diamond
    n1 = ["a", "b", "c", "d"]
    e1 = [("a", "b"), ("a", "c"), ("b", "d"), ("c", "d")]
    r1 = analyze_poset("1. 4-point diamond", n1, transitive_reflexive_closure(n1, e1), e1)
    assert r1["is_lattice"] is True
    assert r1["upper_bounds"]("b", "c") == ["d"]
    assert r1["lub"]("b", "c") == "d"
    assert r1["lower_bounds"]("b", "c") == ["a"]
    assert r1["glb"]("b", "c") == "a"
    print(f"[PASS] {r1['name']}: lattice=True, lub(b,c)=d, glb(b,c)=a")

    # 2. 4-point double-top (a-b, a-c, b-d)
    n2 = ["a", "b", "c", "d"]
    e2 = [("a", "b"), ("a", "c"), ("b", "d")]
    r2 = analyze_poset("2. 4-point double-top", n2, transitive_reflexive_closure(n2, e2), e2)
    assert r2["is_lattice"] is False
    assert r2["tops"] == [] and set(r2["maximals"]) == {"c", "d"}
    assert r2["bottoms"] == ["a"]
    assert r2["upper_bounds"]("c", "d") == []
    assert r2["lub"]("c", "d") is None
    print(f"[PASS] {r2['name']}: lattice=False, maximals={r2['maximals']}, UB(c,d)=[], no lub(c,d)")

    # 3. 6-point bowtie (has top f and bottom a, but non-lattice!)
    n3 = ["a", "b", "c", "d", "e", "f"]
    e3 = [
        ("a", "b"), ("a", "c"),
        ("b", "d"), ("b", "e"), ("c", "d"), ("c", "e"),
        ("d", "f"), ("e", "f"),
    ]
    r3 = analyze_poset("3. 6-point bowtie", n3, transitive_reflexive_closure(n3, e3), e3)
    assert r3["is_lattice"] is False
    assert r3["tops"] == ["f"] and r3["bottoms"] == ["a"]
    assert r3["upper_bounds"]("b", "c") == ["d", "e", "f"]
    assert r3["lub"]("b", "c") is None
    assert r3["lower_bounds"]("d", "e") == ["a", "b", "c"]
    assert r3["glb"]("d", "e") is None
    assert len(r3["missing_lub"]) == 1 and r3["missing_lub"][0][:2] == ("b", "c")
    assert len(r3["missing_glb"]) == 1 and r3["missing_glb"][0][:2] == ("d", "e")
    print(f"[PASS] {r3['name']}: lattice=False (top=f, bottom=a), UB(b,c)={{d,e,f}} no lub; LB(d,e)={{a,b,c}} no glb")

    # 4. Surgery A: 7-point double-diamond (add center m)
    n4 = ["a", "b", "c", "m", "d", "e", "f"]
    e4 = [
        ("a", "b"), ("a", "c"),
        ("b", "m"), ("c", "m"),
        ("m", "d"), ("m", "e"),
        ("d", "f"), ("e", "f"),
    ]
    r4 = analyze_poset("4. Surgery A (7-point double-diamond)", n4, transitive_reflexive_closure(n4, e4), e4)
    assert r4["is_lattice"] is True
    assert r4["lub"]("b", "c") == "m"
    assert r4["glb"]("d", "e") == "m"
    print(f"[PASS] {r4['name']}: lattice=True, lub(b,c)=m, glb(d,e)=m")

    # 5. Surgery B: 6-point bowtie minus edge c-d
    n5 = ["a", "b", "c", "d", "e", "f"]
    e5 = [
        ("a", "b"), ("a", "c"),
        ("b", "d"), ("b", "e"), ("c", "e"),
        ("d", "f"), ("e", "f"),
    ]
    r5 = analyze_poset("5. Surgery B (6-point minus c-d)", n5, transitive_reflexive_closure(n5, e5), e5)
    assert r5["is_lattice"] is True
    assert r5["upper_bounds"]("b", "c") == ["e", "f"] and r5["lub"]("b", "c") == "e"
    assert r5["lower_bounds"]("d", "e") == ["a", "b"] and r5["glb"]("d", "e") == "b"
    assert r5["lub"]("c", "d") == "f" and r5["glb"]("c", "d") == "a"
    print(f"[PASS] {r5['name']}: lattice=True, UB(b,c)={{e,f}}->lub=e, LB(d,e)={{a,b}}->glb=b")

    # 6. Quiz 1: 4-point double-bottom (a-c, b-c, c-d)
    n6 = ["a", "b", "c", "d"]
    e6 = [("a", "c"), ("b", "c"), ("c", "d")]
    r6 = analyze_poset("6. Quiz 1 (4-point double-bottom)", n6, transitive_reflexive_closure(n6, e6), e6)
    assert r6["is_lattice"] is False
    assert r6["tops"] == ["d"] and r6["bottoms"] == [] and set(r6["minimals"]) == {"a", "b"}
    assert r6["lower_bounds"]("a", "b") == [] and r6["glb"]("a", "b") is None
    print(f"[PASS] {r6['name']}: lattice=False, minimals={r6['minimals']}, LB(a,b)=[], no glb(a,b)")

    # 7. Quiz 2: 5-point pentagon N_5 (a-b-d-e, a-c-e)
    n7 = ["a", "b", "c", "d", "e"]
    e7 = [("a", "b"), ("b", "d"), ("d", "e"), ("a", "c"), ("c", "e")]
    r7 = analyze_poset("7. Quiz 2 (5-point pentagon N_5)", n7, transitive_reflexive_closure(n7, e7), e7)
    assert r7["is_lattice"] is True
    assert r7["lub"]("b", "c") == "e" and r7["glb"]("b", "c") == "a"
    assert r7["lub"]("d", "c") == "e" and r7["glb"]("d", "c") == "a"
    # Verify N_5 is indeed non-distributive: d ∧ (b ∨ c) = d ∧ e = d, while (d ∧ b) ∨ (d ∧ c) = b ∨ a = b != d
    lhs = r7["glb"]("d", r7["lub"]("b", "c"))
    rhs = r7["lub"](r7["glb"]("d", "b"), r7["glb"]("d", "c"))
    assert lhs == "d" and rhs == "b" and lhs != rhs
    print(f"[PASS] {r7['name']}: lattice=True (every pair has unique lub/glb; non-distributive d!=b)")

    # 8. Quiz 3: Divisibility poset <{1, 2, 3, 12, 18, 36}, |>
    n8 = [1, 2, 3, 12, 18, 36]
    le8 = {(x, y) for x in n8 for y in n8 if y % x == 0}
    exp_e8 = [
        (1, 2), (1, 3),
        (2, 12), (2, 18), (3, 12), (3, 18),
        (12, 36), (18, 36),
    ]
    r8 = analyze_poset("8. Quiz 3 (<{1,2,3,12,18,36}, |>)", n8, le8, exp_e8)
    assert r8["is_lattice"] is False
    assert r8["tops"] == [36] and r8["bottoms"] == [1]
    assert r8["upper_bounds"](2, 3) == [12, 18, 36] and r8["lub"](2, 3) is None
    assert r8["lower_bounds"](12, 18) == [1, 2, 3] and r8["glb"](12, 18) is None
    # Verify exact isomorphism to 6-point bowtie under map {1->a, 2->b, 3->c, 12->d, 18->e, 36->f}
    iso = {1: "a", 2: "b", 3: "c", 12: "d", 18: "e", 36: "f"}
    mapped_covers = {(iso[u], iso[v]) for u, v in r8["covers"]}
    assert mapped_covers == set(e3), "Quiz 3 is NOT isomorphic to 6-point bowtie!"
    print(f"[PASS] {r8['name']}: lattice=False, isomorphic to 6-point bowtie (missing 6), UB(2,3)={{12,18,36}} no lub")

    print("\nALL 8 POSETS VERIFIED — 100% PASS!")


if __name__ == "__main__":
    main()
