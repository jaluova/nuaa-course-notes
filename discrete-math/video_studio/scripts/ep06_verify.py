#!/usr/bin/env python3
"""
Mathematical & Algorithmic Verification for Discrete Math EP06:
无向树三道送分大题：树叶方程、Kruskal 与 Huffman 编码
Verifies all in-video examples and all 3 closing quiz questions 100% programmatically.
"""
import heapq
import math


def verify_example1_tree_equation():
    # 例 1: 3 个 4 度点、2 个 3 度点、2 个 2 度点，其余全是树叶（1 度点）
    # 设树叶数为 x，总点数 n = 3 + 2 + 2 + x = 7 + x
    # 2(n - 1) = sum(d(v)) = 3*4 + 2*3 + 2*2 + 1*x
    solutions = []
    for x in range(1, 200):
        n = 3 + 2 + 2 + x
        lhs = 2 * (n - 1)
        rhs = 3 * 4 + 2 * 3 + 2 * 2 + x
        if lhs == rhs:
            solutions.append((x, n))
    assert solutions == [(10, 17)], f"Example 1 failed: {solutions}"
    x, n = solutions[0]
    m = n - 1
    assert 2 * m == 12 + 6 + 4 + x == 32
    print(f"[PASS] 例 1 树叶方程: x = {x}, n = {n}, m = {m}, 2(n-1) = sum(d) = {2*m}")


def verify_example2_kruskal():
    # 例 2: 5 节点 7 条边带权连通图
    # 边权升序：(v1,v2):1, (v2,v3):2, (v1,v3):3, (v3,v4):4, (v2,v5):5, (v4,v5):6, (v1,v4):7
    nodes = ["v1", "v2", "v3", "v4", "v5"]
    edges = [
        (1, "v1", "v2"),
        (2, "v2", "v3"),
        (3, "v1", "v3"),
        (4, "v3", "v4"),
        (5, "v2", "v5"),
        (6, "v4", "v5"),
        (7, "v1", "v4"),
    ]
    parent = {u: u for u in nodes}

    def find(u):
        while parent[u] != u:
            parent[u] = parent[parent[u]]
            u = parent[u]
        return u

    chosen = []
    skipped = []
    for w, u, v in sorted(edges):
        if len(chosen) == len(nodes) - 1:
            break
        ru, rv = find(u), find(v)
        if ru == rv:
            skipped.append((w, u, v))
        else:
            parent[ru] = rv
            chosen.append((w, u, v))

    total_w = sum(w for w, _, _ in chosen)
    assert len(chosen) == 4
    assert chosen == [(1, "v1", "v2"), (2, "v2", "v3"), (4, "v3", "v4"), (5, "v2", "v5")], chosen
    assert skipped == [(3, "v1", "v3")], skipped
    assert total_w == 12, total_w

    # Brute-force check all spanning trees to verify 12 is strictly optimal
    from itertools import combinations

    best_w = math.inf
    for comb in combinations(edges, 4):
        p = {u: u for u in nodes}
        ok = True
        for _, u, v in comb:
            ru, rv = u, v
            while p[ru] != ru:
                ru = p[ru]
            while p[rv] != rv:
                rv = p[rv]
            if ru == rv:
                ok = False
                break
            p[ru] = rv
        if ok:
            best_w = min(best_w, sum(w for w, _, _ in comb))
    assert best_w == 12
    print(f"[PASS] 例 2 Kruskal: chosen={chosen}, skipped={skipped}, W(T)={total_w} (brute-force optimal={best_w})")


def build_huffman(weights):
    """Deterministic Huffman tree builder returning (W_def, W_internal, internal_nodes, codes)."""
    # Heap item: (weight, tie_id, node_dict)
    heap = []
    uid = 0
    for w in weights:
        heapq.heappush(heap, (w, uid, {"w": w, "leaf": True, "left": None, "right": None}))
        uid += 1

    internal_weights = []
    merge_steps = []
    while len(heap) > 1:
        w1, _, n1 = heapq.heappop(heap)
        w2, _, n2 = heapq.heappop(heap)
        w_sum = w1 + w2
        internal_weights.append(w_sum)
        merge_steps.append((w1, w2, w_sum))
        parent = {"w": w_sum, "leaf": False, "left": n1, "right": n2}
        heapq.heappush(heap, (w_sum, uid, parent))
        uid += 1

    root = heap[0][2]
    codes = []

    def dfs(node, prefix):
        if node["leaf"]:
            codes.append((node["w"], prefix))
            return
        dfs(node["left"], prefix + "0")
        dfs(node["right"], prefix + "1")

    dfs(root, "")
    w_def = sum(w * len(c) for w, c in codes)
    w_internal = sum(internal_weights)
    assert w_def == w_internal, f"Mismatch W_def={w_def} vs W_internal={w_internal}"

    # Verify prefix-free property
    code_strs = [c for _, c in codes]
    for i, c1 in enumerate(code_strs):
        for j, c2 in enumerate(code_strs):
            if i != j:
                assert not c2.startswith(c1), f"Prefix conflict: {c1} vs {c2}"

    return w_def, w_internal, internal_weights, merge_steps, codes


def verify_example3_huffman():
    weights = [2, 3, 5, 7, 13]
    w_def, w_int, internals, steps, codes = build_huffman(weights)
    assert steps == [(2, 3, 5), (5, 5, 10), (7, 10, 17), (13, 17, 30)], steps
    assert internals == [5, 10, 17, 30]
    assert w_def == 62 and w_int == 62

    # Check the exact video code assignment (left=0, right=1 with larger on left or smaller on left)
    # In our build_huffman: smaller popped first -> left=0, right=1:
    # Step 4: 13 (left=0) + 17 (right=1) => 13 -> "0"
    # Step 3: 7 (left=0) + 10 (right=1) => 7 -> "10"
    # Step 2: 5_leaf (tie_id=2 < 5_merged tie_id=5) -> left=0, right=1 => 5 -> "110"
    # Step 1: 2 (left=0) + 3 (right=1) => 2 -> "1110", 3 -> "1111"
    code_map = dict(codes)
    assert code_map == {13: "0", 7: "10", 5: "110", 2: "1110", 3: "1111"}, code_map

    # Fixed-length encoding comparison
    k = len(weights)
    fixed_bits = math.ceil(math.log2(k))
    assert fixed_bits == 3
    total_freq = sum(weights)
    assert total_freq == 30
    fixed_len = fixed_bits * total_freq
    assert fixed_len == 90
    saved = fixed_len - w_def
    assert saved == 28
    saving_pct = saved / fixed_len * 100.0
    assert abs(saving_pct - 31.111111) < 1e-4
    print(
        f"[PASS] 例 3 Huffman: steps={steps}, W(T)={w_def} (双校验={w_int}), "
        f"codes={code_map}, fixed={fixed_len}, saved={saved}/90={saving_pct:.2f}%"
    )


def verify_quiz():
    # Quiz 01: 1 个 3 度点、2 个 2 度点，其余全为树叶 -> 求树叶数 x
    # n = 1 + 2 + x = 3 + x
    # 2(n - 1) = 2(2 + x) = 4 + 2x = 1*3 + 2*2 + x = 7 + x => x = 3, n = 6
    sol1 = [x for x in range(1, 50) if 2 * ((3 + x) - 1) == 3 + 4 + x]
    assert sol1 == [3], sol1
    print(f"[PASS] 结尾题 01: x = {sol1[0]} 片树叶 (n = {3 + sol1[0]}, m = {2 + sol1[0]})")

    # Quiz 02: 权集 {1, 2, 4, 5, 8}
    weights_q2 = [1, 2, 4, 5, 8]
    w_def, w_int, internals, steps, codes = build_huffman(weights_q2)
    # 1+2=3 -> 3+4=7 -> 5+7=12 -> 8+12=20
    # W(T) = 3 + 7 + 12 + 20 = 42
    # Check by lengths: 8->1, 5->2, 4->3, 1->4, 2->4 => 8*1 + 5*2 + 4*3 + 1*4 + 2*4 = 8+10+12+4+8 = 42
    assert steps == [(1, 2, 3), (3, 4, 7), (5, 7, 12), (8, 12, 20)], steps
    assert internals == [3, 7, 12, 20]
    assert w_def == 42 and w_int == 42
    code_map = dict(codes)
    print(f"[PASS] 结尾题 02: steps={steps}, W(T)={w_def} (双校验={w_int}), codes={code_map}")

    # Quiz 03: 3 位等长二进制编码节约率
    total_freq = sum(weights_q2)
    assert total_freq == 20
    fixed_len = 3 * total_freq
    assert fixed_len == 60
    saved = fixed_len - w_def
    assert saved == 18
    # 18 / 60 = 3 / 10 = 30% exact!
    assert saved * 10 == 3 * fixed_len
    print(f"[PASS] 结尾题 03: fixed={fixed_len}, W(T)={w_def}, saved={saved}/{fixed_len} = 30% (EXACT)")


def main():
    verify_example1_tree_equation()
    verify_example2_kruskal()
    verify_example3_huffman()
    verify_quiz()
    print("\nALL EP06 VERIFICATIONS PASSED 100%!")


if __name__ == "__main__":
    main()
