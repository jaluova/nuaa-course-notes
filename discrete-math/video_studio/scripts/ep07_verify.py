#!/usr/bin/env python3
"""
Programmatic mathematical verification for Discrete Math EP07:
《特殊图三大必考判别：欧拉图、哈密顿图与平面图》
Verifies all graphs, degrees, Euler trails, Hamiltonian necessary/sufficient conditions,
planar Euler formula, K5/K3,3 non-planarity proofs, and all 3 quiz problems.
"""
from collections import defaultdict, deque
from itertools import permutations


def is_connected(vertices, edges):
    if not vertices:
        return True
    adj = defaultdict(list)
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    start = next(iter(vertices))
    visited = {start}
    q = deque([start])
    while q:
        cur = q.popleft()
        for nxt in adj[cur]:
            if nxt not in visited:
                visited.add(nxt)
                q.append(nxt)
    return len(visited) == len(vertices)


def count_components(vertices, edges):
    adj = defaultdict(list)
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    visited = set()
    comps = 0
    for v in vertices:
        if v not in visited:
            comps += 1
            q = deque([v])
            visited.add(v)
            while q:
                cur = q.popleft()
                for nxt in adj[cur]:
                    if nxt not in visited:
                        visited.add(nxt)
                        q.append(nxt)
    return comps


def vertex_degrees(vertices, edges):
    deg = {v: 0 for v in vertices}
    for u, v in edges:
        deg[u] += 1
        deg[v] += 1
    return deg


def has_euler_trail_hierholzer(vertices, edges, start_v):
    adj = defaultdict(list)
    for idx, (u, v) in enumerate(edges):
        adj[u].append((v, idx))
        adj[v].append((u, idx))
    used = set()
    stack = [start_v]
    path = []
    while stack:
        u = stack[-1]
        while adj[u] and adj[u][-1][1] in used:
            adj[u].pop()
        if adj[u]:
            v, eid = adj[u].pop()
            used.add(eid)
            stack.append(v)
        else:
            path.append(stack.pop())
    path.reverse()
    return len(used) == len(edges), path


def has_hamiltonian_cycle(vertices, edges):
    vlist = list(vertices)
    adj = defaultdict(set)
    for u, v in edges:
        adj[u].add(v)
        adj[v].add(u)
    first = vlist[0]
    for perm in permutations(vlist[1:]):
        cyc = [first] + list(perm)
        ok = True
        for i in range(len(cyc)):
            if cyc[(i + 1) % len(cyc)] not in adj[cyc[i]]:
                ok = False
                break
        if ok:
            return True, cyc + [first]
    return False, None


def verify_euler_section():
    # 1. Königsberg 7-bridge multigraph
    V = ["A", "B", "C", "D"]
    E7 = [
        ("A", "B"), ("A", "B"),
        ("C", "B"), ("C", "B"),
        ("A", "D"), ("C", "D"), ("B", "D"),
    ]
    assert is_connected(V, E7)
    deg7 = vertex_degrees(V, E7)
    assert deg7 == {"A": 3, "B": 5, "C": 3, "D": 3}, deg7
    assert sum(deg7.values()) == 2 * len(E7) == 14
    odd7 = [v for v, d in deg7.items() if d % 2 == 1]
    assert len(odd7) == 4, odd7

    # 2. Add 1 bridge between A and D -> Semi-Eulerian (degrees: A=4, D=4, B=5, C=3)
    E8 = E7 + [("A", "D")]
    assert is_connected(V, E8)
    deg8 = vertex_degrees(V, E8)
    assert deg8 == {"A": 4, "B": 5, "C": 3, "D": 4}, deg8
    assert sum(deg8.values()) == 2 * len(E8) == 16
    odd8 = [v for v, d in deg8.items() if d % 2 == 1]
    assert sorted(odd8) == ["B", "C"]
    ok_trail, trail = has_euler_trail_hierholzer(V, E8, "B")
    assert ok_trail and trail[0] == "B" and trail[-1] == "C" and len(trail) == len(E8) + 1
    print(f"[PASS] S02 Euler: 7-bridge deg={deg7} (4 odd -> NO); +1 edge(A,D) deg={deg8} (2 odd B,C -> Semi-Euler trail len={len(trail)-1})")


def verify_hamilton_section():
    # 1. 5-vertex bow-tie graph
    V = ["v1", "v2", "c", "v3", "v4"]
    E = [("v1", "v2"), ("v1", "c"), ("v2", "c"), ("c", "v3"), ("c", "v4"), ("v3", "v4")]
    assert is_connected(V, E)
    # Delete V1 = {"c"}, k = 1
    V_rem = [v for v in V if v != "c"]
    E_rem = [(u, v) for (u, v) in E if u != "c" and v != "c"]
    p_comp = count_components(V_rem, E_rem)
    assert p_comp == 2 > 1, f"Expected p(G-V1)=2 > 1, got {p_comp}"
    has_hc, _ = has_hamiltonian_cycle(V, E)
    assert not has_hc, "Bow-tie must NOT be Hamiltonian"

    # 2. C5 counterexample to converse of Ore's theorem
    Vc5 = ["v1", "v2", "v3", "v4", "v5"]
    Ec5 = [("v1", "v2"), ("v2", "v3"), ("v3", "v4"), ("v4", "v5"), ("v5", "v1")]
    deg_c5 = vertex_degrees(Vc5, Ec5)
    assert all(d == 2 for d in deg_c5.values())
    edge_set = {tuple(sorted(e)) for e in Ec5}
    non_adj_sums = [
        deg_c5[u] + deg_c5[v]
        for i, u in enumerate(Vc5)
        for v in Vc5[i + 1:]
        if tuple(sorted((u, v))) not in edge_set
    ]
    assert all(s == 4 < 5 for s in non_adj_sums)
    has_hc_c5, cyc_c5 = has_hamiltonian_cycle(Vc5, Ec5)
    assert has_hc_c5, "C5 must BE Hamiltonian"
    print(f"[PASS] S03 Hamilton: Bow-tie p(G-{{c}})={p_comp} > 1 (HC={has_hc}); C5 Ore sum={non_adj_sums[0]}<5 yet HC={has_hc_c5} ({cyc_c5})")


def verify_planar_and_k5_k33():
    # 1. 4-vertex square with 1 diagonal
    n, m, r = 4, 5, 3
    assert n - m + r == 2
    face_degs = [3, 3, 4]  # two triangles + outer 4-cycle
    assert len(face_degs) == r and sum(face_degs) == 2 * m

    # 2. K5 non-planarity
    n_k5 = 5
    m_k5 = n_k5 * (n_k5 - 1) // 2
    assert m_k5 == 10
    bound_k5 = 3 * n_k5 - 6
    assert bound_k5 == 9 and m_k5 > bound_k5

    # 3. K3,3 non-planarity (bipartite => triangle-free)
    V_l = ["u1", "u2", "u3"]
    V_r = ["w1", "w2", "w3"]
    E_k33 = [(u, w) for u in V_l for w in V_r]
    n_k33 = len(V_l) + len(V_r)
    m_k33 = len(E_k33)
    assert n_k33 == 6 and m_k33 == 9
    # Verify K3,3 has no triangles
    adj = defaultdict(set)
    for u, v in E_k33:
        adj[u].add(v)
        adj[v].add(u)
    all_v = V_l + V_r
    has_tri = any(
        (v in adj[u] and w in adj[v] and w in adj[u])
        for i, u in enumerate(all_v)
        for j, v in enumerate(all_v[i + 1:], i + 1)
        for w in all_v[j + 1:]
    )
    assert not has_tri
    bound_k33_general = 3 * n_k33 - 6
    bound_k33_tri_free = 2 * n_k33 - 4
    assert bound_k33_general == 12 and m_k33 <= bound_k33_general  # 3n-6 fails to catch K3,3!
    assert bound_k33_tri_free == 8 and m_k33 > bound_k33_tri_free  # 2n-4 catches K3,3!
    print(f"[PASS] S04/S05 Planar: Square+diag 4-5+3=2 (faces={face_degs}); K5: m=10>9; K3,3: tri-free m=9>8 (3n-6=12 fails)")


def verify_quizzes():
    # Quiz 01: K4 vs K5 Eulerian
    k4_degs = [3] * 4
    k5_degs = [4] * 5
    k4_odd = sum(d % 2 for d in k4_degs)
    k5_odd = sum(d % 2 for d in k5_degs)
    assert k4_odd == 4 and k5_odd == 0

    # Quiz 02: Connected planar graph n=8, m=13 -> r=?
    n2, m2 = 8, 13
    r2 = 2 - n2 + m2
    assert r2 == 7 and m2 <= 3 * n2 - 6

    # Quiz 03: 7-vertex simple connected triangle-free graph with m=11 edges
    n3, m3 = 7, 11
    bound3_general = 3 * n3 - 6  # 15 (trap!)
    bound3_trifree = 2 * n3 - 4  # 10 (catches it!)
    assert bound3_general == 15 and bound3_trifree == 10 and m3 > bound3_trifree
    print(f"[PASS] S07 Quizzes: Q1 K4({k4_odd} odd=NO) vs K5({k5_odd} odd=YES); Q2 r={r2}; Q3 m=11>2(7)-4=10 (NO planar)")


if __name__ == "__main__":
    verify_euler_section()
    verify_hamilton_section()
    verify_planar_and_k5_k33()
    verify_quizzes()
    print("[ALL PASS] EP07 mathematical verification 100% PASSED.")
