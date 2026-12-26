#!/usr/bin/env python3
"""
Programmatic Mathematical Verification for Discrete Math EP12:
《二部图判别与匹配：交错路径、对称差与 Hall 条件》

Verifies 100% of graphs, 2-colorings, odd cycles, degrees, t-condition,
Hall's Marriage Condition (all 2^n subsets), augmenting paths, symmetric difference,
counterexamples, and all 3 quiz answers.
"""
from collections import deque
from itertools import combinations


def check_bipartite(vertices, edges):
    adj = {v: set() for v in vertices}
    for u, v in edges:
        adj[u].add(v)
        adj[v].add(u)
    color = {}
    for start in vertices:
        if start in color:
            continue
        color[start] = 0
        q = deque([start])
        while q:
            u = q.popleft()
            for w in sorted(adj[u]):
                if w not in color:
                    color[w] = 1 - color[u]
                    q.append(w)
                elif color[w] == color[u]:
                    return False, None, (u, w)
    v1 = sorted([v for v, c in color.items() if c == 0])
    v2 = sorted([v for v, c in color.items() if c == 1])
    return True, (v1, v2), None


def norm_edge(e):
    u, v = e
    return (u, v) if u <= v else (v, u)


def max_bipartite_matching(v1, v2, edges):
    adj = {u: [] for u in v1}
    for u, v in edges:
        if u in adj and v in v2:
            adj[u].append(v)
        elif v in adj and u in v2:
            adj[v].append(u)
    match_r = {}

    def dfs(u, seen):
        for v in adj[u]:
            if v in seen:
                continue
            seen.add(v)
            if v not in match_r or dfs(match_r[v], seen):
                match_r[v] = u
                return True
        return False

    for u in v1:
        dfs(u, set())
    return {norm_edge((u, v)) for v, u in match_r.items()}


def check_hall(v1, v2, edges):
    adj = {u: set() for u in v1}
    for u, v in edges:
        if u in adj and v in v2:
            adj[u].add(v)
        elif v in adj and u in v2:
            adj[v].add(u)
    violations = []
    checked = 0
    for r in range(len(v1) + 1):
        for subset in combinations(v1, r):
            checked += 1
            nbrs = set()
            for u in subset:
                nbrs |= adj[u]
            if len(nbrs) < len(subset):
                violations.append((subset, sorted(nbrs)))
    return checked, violations


def check_t_condition(v1, v2, edges):
    deg = {v: 0 for v in list(v1) + list(v2)}
    for u, v in edges:
        deg[u] += 1
        deg[v] += 1
    min_left = min(deg[u] for u in v1)
    max_right = max(deg[v] for v in v2)
    feasible_t = [t for t in range(1, max(min_left, max_right) + 2) if min_left >= t and max_right <= t]
    return deg, min_left, max_right, feasible_t


def main():
    print("=== EP12 Mathematical Verification ===")

    # 1. Scene 2: Graph A (Bipartite) & Graph B (Non-bipartite)
    va = ["u1", "u2", "u3", "u4", "u5"]
    ea = [("u1", "u2"), ("u2", "u3"), ("u3", "u4"), ("u4", "u1"), ("u2", "u5")]
    ok_a, part_a, conflict_a = check_bipartite(va, ea)
    assert ok_a, f"Graph A should be bipartite, got conflict {conflict_a}"
    assert part_a == (["u1", "u3", "u5"], ["u2", "u4"]), f"Unexpected partition {part_a}"
    print(f"[PASS] Graph A is bipartite: V1={part_a[0]}, V2={part_a[1]}")

    vb = ["v1", "v2", "v3", "v4"]
    eb = [("v1", "v2"), ("v2", "v3"), ("v3", "v1"), ("v3", "v4")]
    ok_b, part_b, conflict_b = check_bipartite(vb, eb)
    assert not ok_b, "Graph B must NOT be bipartite"
    print(f"[PASS] Graph B is NOT bipartite (odd cycle v1-v2-v3-v1, conflict={conflict_b})")

    # 2. Scene 3 & 4 & 5: Core 4x4 Bipartite Graph G
    v1 = ["x1", "x2", "x3", "x4"]
    v2 = ["y1", "y2", "y3", "y4"]
    m_edges = [("x1", "y1"), ("x2", "y2"), ("x3", "y3")]
    non_m_edges = [("x4", "y1"), ("x1", "y3"), ("x3", "y4"), ("x2", "y1"), ("x3", "y2")]
    g_edges = m_edges + non_m_edges
    g_edge_set = {norm_edge(e) for e in g_edges}
    m_set = {norm_edge(e) for e in m_edges}

    assert len(g_edge_set) == 8, "G must have 8 distinct edges"
    ok_g, _, _ = check_bipartite(v1 + v2, g_edges)
    assert ok_g, "G must be bipartite"

    # Check M is a valid matching
    m_verts = [v for e in m_edges for v in e]
    assert len(m_verts) == len(set(m_verts)) == 6, "M must be a valid matching of size 3"
    unsat_v1 = [x for x in v1 if x not in m_verts]
    unsat_v2 = [y for y in v2 if y not in m_verts]
    assert unsat_v1 == ["x4"] and unsat_v2 == ["y4"], f"Unexpected unsaturated: {unsat_v1}, {unsat_v2}"
    print(f"[PASS] Core 4x4 G valid; |M|=3; unsaturated={unsat_v1 + unsat_v2}")

    # Verify augmenting alternating path P: x4 - y1 - x1 - y3 - x3 - y4
    p_nodes = ["x4", "y1", "x1", "y3", "x3", "y4"]
    assert len(p_nodes) == len(set(p_nodes)), "P must be a simple path"
    assert p_nodes[0] in unsat_v1 and p_nodes[-1] in unsat_v2, "Endpoints of P must be unsaturated"
    p_edges = [norm_edge((p_nodes[i], p_nodes[i + 1])) for i in range(len(p_nodes) - 1)]
    for i, e in enumerate(p_edges):
        assert e in g_edge_set, f"Edge {e} not in G"
        expected_in_m = (i % 2 == 1)
        assert (e in m_set) == expected_in_m, f"Alternation broken at step {i}: {e}"
    p_edge_set = set(p_edges)
    assert len(p_edge_set) == 5

    # Symmetric difference M' = M ^ E(P)
    m_prime = m_set ^ p_edge_set
    expected_m_prime = {norm_edge(e) for e in [("x4", "y1"), ("x2", "y2"), ("x1", "y3"), ("x3", "y4")]}
    assert m_prime == expected_m_prime, f"Unexpected M': {m_prime}"
    mp_verts = [v for e in m_prime for v in e]
    assert len(mp_verts) == len(set(mp_verts)) == 8, "M' must saturate all 8 vertices"
    assert m_prime.issubset(g_edge_set)
    print(f"[PASS] Augmenting path P valid (5 edges); M' = M ^ E(P) = {sorted(m_prime)} (|M'|=4, complete matching)")

    # Verify t-condition FAILS on G, while Hall's condition PASSES on all 16 subsets
    deg_g, min_l, max_r, feas_t = check_t_condition(v1, v2, g_edges)
    assert deg_g == {"x1": 2, "x2": 2, "x3": 3, "x4": 1, "y1": 3, "y2": 2, "y3": 2, "y4": 1}, f"Degrees mismatch: {deg_g}"
    assert min_l == 1 and max_r == 3 and feas_t == [], f"t-condition should fail: {min_l}, {max_r}, {feas_t}"
    checked_g, viol_g = check_hall(v1, v2, g_edges)
    assert checked_g == 16 and viol_g == [], f"Hall should pass for all 16 subsets of G, got {viol_g}"
    print(f"[PASS] On G: min d(x)={min_l} < max d(y)={max_r} -> t-condition FAILS; Hall PASSES on all {checked_g}/16 subsets")

    # 3. Scene 5: Hall Violation Counterexample G_fail
    g_fail_edges = [
        ("x1", "y1"), ("x1", "y2"),
        ("x2", "y1"), ("x2", "y2"),
        ("x3", "y1"), ("x3", "y2"),
        ("x4", "y3"), ("x4", "y4"),
    ]
    checked_f, viol_f = check_hall(v1, v2, g_fail_edges)
    assert any(sub == ("x1", "x2", "x3") and nbrs == ["y1", "y2"] for sub, nbrs in viol_f)
    mm_fail = max_bipartite_matching(v1, v2, g_fail_edges)
    assert len(mm_fail) == 3 < 4, f"Expected max matching 3, got {len(mm_fail)}"
    print(f"[PASS] Counterexample G_fail violates Hall at A={{x1,x2,x3}} -> |N(A)|=2 < 3=|A|; max matching={len(mm_fail)}")

    # 4. Quiz 1: 4-cycle a-b-c-d-a + diagonal a-c + pendant c-e
    vq1 = ["a", "b", "c", "d", "e"]
    eq1 = [("a", "b"), ("b", "c"), ("c", "d"), ("d", "a"), ("a", "c"), ("c", "e")]
    ok_q1, _, conf_q1 = check_bipartite(vq1, eq1)
    assert not ok_q1, "Quiz 1 must NOT be bipartite"
    print(f"[PASS] Quiz 1 NOT bipartite (contains 3-cycle a-b-c-a, conflict={conf_q1})")

    # 5. Quiz 2: 3x3 symmetric difference
    m_q2 = {norm_edge(e) for e in [("x1", "y1"), ("x2", "y2")]}
    p_q2_nodes = ["x3", "y1", "x1", "y3"]
    p_q2_edges = {norm_edge((p_q2_nodes[i], p_q2_nodes[i + 1])) for i in range(len(p_q2_nodes) - 1)}
    mp_q2 = m_q2 ^ p_q2_edges
    exp_q2 = {norm_edge(e) for e in [("x3", "y1"), ("x2", "y2"), ("x1", "y3")]}
    assert mp_q2 == exp_q2
    mp_q2_verts = [v for e in mp_q2 for v in e]
    assert len(mp_q2_verts) == len(set(mp_q2_verts)) == 6
    print(f"[PASS] Quiz 2 M' = {sorted(mp_q2)} (size 3 complete matching)")

    # 6. Quiz 3: Couriers & Zones
    q3_edges_part1 = [
        ("x1", "y1"), ("x1", "y2"),
        ("x2", "y1"), ("x2", "y2"),
        ("x3", "y1"), ("x3", "y2"),
        ("x4", "y1"), ("x4", "y2"), ("x4", "y3"), ("x4", "y4"),
    ]
    _, viol_q3 = check_hall(v1, v2, q3_edges_part1)
    assert any(sub == ("x1", "x2", "x3") and nbrs == ["y1", "y2"] for sub, nbrs in viol_q3)
    mm_q3 = max_bipartite_matching(v1, v2, q3_edges_part1)
    assert len(mm_q3) == 3 < 4
    # Part 2: t-condition with t=3 on 4x4 (e.g. K_{4,4} minus a perfect matching -> 3-regular)
    q3_edges_part2 = [(x, y) for i, x in enumerate(v1) for j, y in enumerate(v2) if i != j]
    deg_q3p2, min_l2, max_r2, feas_t2 = check_t_condition(v1, v2, q3_edges_part2)
    assert min_l2 == 3 and max_r2 == 3 and 3 in feas_t2
    _, viol_q3p2 = check_hall(v1, v2, q3_edges_part2)
    assert viol_q3p2 == []
    mm_q3p2 = max_bipartite_matching(v1, v2, q3_edges_part2)
    assert len(mm_q3p2) == 4
    print(f"[PASS] Quiz 3 Part1 fails Hall (|N({{x1,x2,x3}})|=2<3, max=3); Part2 satisfies t=3 -> complete matching |M|=4")

    print("\nALL EP12 VERIFICATIONS: 100% PASS")


if __name__ == "__main__":
    main()
