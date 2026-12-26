#!/usr/bin/env python3
"""
Programmatic verification for Discrete Math EP05:
图论纯计算三件套：握手定理、邻接矩阵与 Dijkstra
Verifies all examples (Ex1 Handshake, Ex2 A^2 walks/cycles, Ex3 5-node Dijkstra)
and all 3 closing quiz problems with 100% deterministic assertions.
"""
import heapq
import numpy as np


def run_dijkstra(n: int, edges: list[tuple[int, int, int]], src: int, dst: int):
    """Run Dijkstra on 1-indexed undirected weighted graph and record every P-lock & relaxation."""
    adj: dict[int, list[tuple[int, int]]] = {i: [] for i in range(1, n + 1)}
    for u, v, w in edges:
        assert w >= 0, f"Negative weight found: ({u}, {v}, {w})"
        adj[u].append((v, w))
        adj[v].append((u, w))

    dist = {i: float("inf") for i in range(1, n + 1)}
    parent: dict[int, int | None] = {i: None for i in range(1, n + 1)}
    locked: set[int] = set()
    dist[src] = 0

    history = []
    while len(locked) < n:
        # Pick unlocked vertex with minimum distance (tie-break by smallest index)
        u = min((v for v in range(1, n + 1) if v not in locked), key=lambda v: (dist[v], v))
        locked.add(u)
        relaxations = []
        for v, w in sorted(adj[u]):
            if v in locked:
                continue
            cand = dist[u] + w
            if cand < dist[v]:
                old = dist[v]
                dist[v] = cand
                parent[v] = u
                relaxations.append((v, old, cand))
        history.append({
            "locked": u,
            "dist_u": dist[u],
            "relaxations": relaxations,
            "snapshot": {k: (None if dist[k] == float("inf") else int(dist[k])) for k in range(1, n + 1)},
        })

    # Reconstruct path
    path = []
    cur: int | None = dst
    while cur is not None:
        path.append(cur)
        cur = parent[cur]
    path.reverse()
    assert path[0] == src and path[-1] == dst

    # Cross-check with heap Dijkstra
    pq = [(0, src)]
    best = {src: 0}
    while pq:
        d, u = heapq.heappop(pq)
        if d > best.get(u, float("inf")):
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < best.get(v, float("inf")):
                best[v] = nd
                heapq.heappush(pq, (nd, v))
    assert best[dst] == dist[dst]
    return int(dist[dst]), path, history


def enumerate_walks(A: np.ndarray, length: int):
    """Brute-force enumerate all directed walks of given length on 1-indexed adjacency matrix A."""
    n = A.shape[0]
    walks = []

    def dfs(path):
        if len(path) - 1 == length:
            walks.append(tuple(path))
            return
        u = path[-1]
        for v in range(1, n + 1):
            if A[u - 1, v - 1] > 0:
                dfs(path + [v])

    for s in range(1, n + 1):
        dfs([s])
    return walks


def main():
    print("=== EP05 数学与算法全量程序验算 ===")

    # 1. Ex1: Handshake Theorem
    m_ex1 = 16
    deg_sum_known = 3 * 4 + 4 * 3
    rem = 2 * m_ex1 - deg_sum_known
    assert rem % 2 == 0 and rem >= 0
    k_ex1 = rem // 2
    n_ex1 = 3 + 4 + k_ex1
    assert 2 * m_ex1 == 32
    assert k_ex1 == 4
    assert n_ex1 == 11
    # Check realizability of degree sequence [4,4,4,3,3,3,3,2,2,2,2] via Havel-Hakimi
    seq = [4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2]
    assert sum(seq) == 2 * m_ex1
    assert sum(1 for d in seq if d % 2 == 1) % 2 == 0
    hh = sorted(seq, reverse=True)
    while hh:
        d = hh.pop(0)
        assert d <= len(hh)
        for i in range(d):
            hh[i] -= 1
            assert hh[i] >= 0
        hh.sort(reverse=True)
    print(f"[PASS] 例 1 握手定理: 2m={2*m_ex1}, k={k_ex1}, n={n_ex1}, 度序列可图化校验通过")

    # 2. Ex2: 3-node directed graph A & A^2
    A_ex2 = np.array([
        [0, 1, 1],
        [0, 0, 1],
        [1, 0, 0],
    ], dtype=int)
    A2_ex2 = A_ex2 @ A_ex2
    expected_A2_ex2 = np.array([
        [1, 0, 1],
        [1, 0, 0],
        [0, 1, 1],
    ], dtype=int)
    assert np.array_equal(A2_ex2, expected_A2_ex2), f"A2 mismatch:\n{A2_ex2}"
    assert int(A2_ex2[0, 2]) == 1  # (A^2)_{13} = 1
    total_walks_ex2 = int(A2_ex2.sum())
    total_cycles_ex2 = int(np.trace(A2_ex2))
    assert total_walks_ex2 == 5
    assert total_cycles_ex2 == 2
    walks_ex2 = enumerate_walks(A_ex2, 2)
    cycles_ex2 = [w for w in walks_ex2 if w[0] == w[-1]]
    assert len(walks_ex2) == total_walks_ex2
    assert len(cycles_ex2) == total_cycles_ex2
    assert (1, 2, 3) in walks_ex2
    print(f"[PASS] 例 2 邻接矩阵 A^2: total_walks={total_walks_ex2}, tr(A^2)={total_cycles_ex2}, walks={walks_ex2}, cycles={cycles_ex2}")

    # 3. Ex3: 5-node Dijkstra
    edges_ex3 = [
        (1, 2, 2),
        (1, 3, 6),
        (2, 3, 3),
        (2, 4, 7),
        (3, 4, 1),
        (3, 5, 5),
        (4, 5, 2),
    ]
    dist_ex3, path_ex3, hist_ex3 = run_dijkstra(5, edges_ex3, 1, 5)
    assert dist_ex3 == 8
    assert path_ex3 == [1, 2, 3, 4, 5]
    # Verify exact step-by-step lock order and key "detour is shorter" relaxations
    assert [h["locked"] for h in hist_ex3] == [1, 2, 3, 4, 5]
    assert hist_ex3[0]["snapshot"] == {1: 0, 2: 2, 3: 6, 4: None, 5: None}
    assert hist_ex3[1]["snapshot"] == {1: 0, 2: 2, 3: 5, 4: 9, 5: None}   # v3 relaxed 6 -> 5
    assert hist_ex3[2]["snapshot"] == {1: 0, 2: 2, 3: 5, 4: 6, 5: 10}     # v4 relaxed 9 -> 6
    assert hist_ex3[3]["snapshot"] == {1: 0, 2: 2, 3: 5, 4: 6, 5: 8}      # v5 relaxed 10 -> 8
    assert hist_ex3[4]["snapshot"] == {1: 0, 2: 2, 3: 5, 4: 6, 5: 8}
    print(f"[PASS] 例 3 Dijkstra: shortest={dist_ex3}, path={'->'.join(f'v{x}' for x in path_ex3)}")

    # 4. Quiz 01: Handshake mental math
    m_q1 = 12
    assert (2 * m_q1) % 3 == 0
    n_q1 = (2 * m_q1) // 3
    assert n_q1 == 8
    assert 3 % 2 == 1  # 3 odd-degree vertices is impossible
    print(f"[PASS] 题 01 握手心算: n={n_q1}; 恰有 3 个奇度顶点不可能（奇度顶点数必为偶数）")

    # 5. Quiz 02: 3x3 A^2
    A_q2 = np.array([
        [0, 1, 0],
        [0, 0, 1],
        [1, 1, 0],
    ], dtype=int)
    A2_q2 = A_q2 @ A_q2
    expected_A2_q2 = np.array([
        [0, 0, 1],
        [1, 1, 0],
        [0, 1, 1],
    ], dtype=int)
    assert np.array_equal(A2_q2, expected_A2_q2), f"Quiz 02 A^2 mismatch:\n{A2_q2}"
    walks_q2 = enumerate_walks(A_q2, 2)
    cycles_q2 = [w for w in walks_q2 if w[0] == w[-1]]
    assert int(A2_q2.sum()) == 5 == len(walks_q2)
    assert int(np.trace(A2_q2)) == 2 == len(cycles_q2)
    print(f"[PASS] 题 02 邻接矩阵: A^2={A2_q2.tolist()}, walks={len(walks_q2)}, cycles={len(cycles_q2)} ({cycles_q2})")

    # 6. Quiz 03: 4-node Dijkstra
    edges_q3 = [
        (1, 2, 2),
        (1, 3, 5),
        (2, 3, 1),
        (2, 4, 6),
        (3, 4, 2),
    ]
    dist_q3, path_q3, hist_q3 = run_dijkstra(4, edges_q3, 1, 4)
    assert dist_q3 == 5
    assert path_q3 == [1, 2, 3, 4]
    assert [h["locked"] for h in hist_q3] == [1, 2, 3, 4]
    assert hist_q3[0]["snapshot"] == {1: 0, 2: 2, 3: 5, 4: None}
    assert hist_q3[1]["snapshot"] == {1: 0, 2: 2, 3: 3, 4: 8}
    assert hist_q3[2]["snapshot"] == {1: 0, 2: 2, 3: 3, 4: 5}
    assert hist_q3[3]["snapshot"] == {1: 0, 2: 2, 3: 3, 4: 5}
    print(f"[PASS] 题 03 Dijkstra: shortest={dist_q3}, path={'->'.join(f'v{x}' for x in path_q3)}")

    print("ALL EP05 VERIFICATIONS 100% PASS!")


if __name__ == "__main__":
    main()
