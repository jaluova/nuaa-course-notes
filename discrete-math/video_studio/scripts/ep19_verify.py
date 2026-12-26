#!/usr/bin/env python3
"""
Programmatic Mathematical Verification for Discrete Math EP19:
《表达式树（波兰/逆波兰式）、对偶图与点着色》
Verifies every formula, tree traversal, planar face degree (via combinatorial
half-edge rotation system), dual graph construction, chromatic number (exact
exhaustive search), and all 3 quiz problems. 100% PASS required.
"""
from fractions import Fraction
from itertools import product


# =============================================================================
# 1. Expression Tree, Polish (Prefix) & Reverse Polish (Postfix)
# =============================================================================
class Node:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

    def preorder(self):
        res = [self.val]
        if self.left:
            res.extend(self.left.preorder())
        if self.right:
            res.extend(self.right.preorder())
        return res

    def postorder(self):
        res = []
        if self.left:
            res.extend(self.left.postorder())
        if self.right:
            res.extend(self.right.postorder())
        res.append(self.val)
        return res

    def eval_tree(self, env):
        if self.left is None and self.right is None:
            return Fraction(env[self.val])
        lv = self.left.eval_tree(env)
        rv = self.right.eval_tree(env)
        if self.val == "+":
            return lv + rv
        if self.val == "-":
            return lv - rv
        if self.val == "×":
            return lv * rv
        if self.val == "÷":
            return lv / rv
        raise ValueError(f"Unknown op {self.val}")


def eval_prefix(tokens, env):
    stack = []
    for tok in reversed(tokens):
        if tok in ("+", "-", "×", "÷"):
            a = stack.pop()
            b = stack.pop()
            if tok == "+":
                stack.append(a + b)
            elif tok == "-":
                stack.append(a - b)
            elif tok == "×":
                stack.append(a * b)
            elif tok == "÷":
                stack.append(a / b)
        else:
            stack.append(Fraction(env[tok]))
    assert len(stack) == 1
    return stack[0]


def eval_postfix(tokens, env):
    stack = []
    for tok in tokens:
        if tok in ("+", "-", "×", "÷"):
            b = stack.pop()
            a = stack.pop()
            if tok == "+":
                stack.append(a + b)
            elif tok == "-":
                stack.append(a - b)
            elif tok == "×":
                stack.append(a * b)
            elif tok == "÷":
                stack.append(a / b)
        else:
            stack.append(Fraction(env[tok]))
    assert len(stack) == 1
    return stack[0]


def verify_expr_trees():
    # Main example: (a + b × c) ÷ (d - e)
    t_main = Node(
        "÷",
        Node("+", Node("a"), Node("×", Node("b"), Node("c"))),
        Node("-", Node("d"), Node("e")),
    )
    pre_main = t_main.preorder()
    post_main = t_main.postorder()
    assert pre_main == ["÷", "+", "a", "×", "b", "c", "-", "d", "e"], pre_main
    assert post_main == ["a", "b", "c", "×", "+", "d", "e", "-", "÷"], post_main

    test_envs = [
        {"a": 10, "b": 3, "c": 4, "d": 9, "e": 3},
        {"a": 7, "b": 2, "c": 5, "d": 11, "e": 4},
        {"a": -3, "b": 6, "c": 2, "d": 5, "e": 8},
    ]
    for env in test_envs:
        expected = Fraction(env["a"] + env["b"] * env["c"], env["d"] - env["e"])
        assert t_main.eval_tree(env) == expected
        assert eval_prefix(pre_main, env) == expected
        assert eval_postfix(post_main, env) == expected

    # Confirm non-commutativity when swapping subtraction children (d - e != e - d)
    env0 = test_envs[0]
    swapped_sub = Node("÷", t_main.left, Node("-", Node("e"), Node("d")))
    assert swapped_sub.eval_tree(env0) == -t_main.eval_tree(env0)

    # Quiz 1: (a + b) × (c - d)
    t_q1 = Node(
        "×",
        Node("+", Node("a"), Node("b")),
        Node("-", Node("c"), Node("d")),
    )
    pre_q1 = t_q1.preorder()
    post_q1 = t_q1.postorder()
    assert pre_q1 == ["×", "+", "a", "b", "-", "c", "d"], pre_q1
    assert post_q1 == ["a", "b", "+", "c", "d", "-", "×"], post_q1

    for env in [
        {"a": 2, "b": 5, "c": 9, "d": 3},
        {"a": 4, "b": -1, "c": 3, "d": 10},
    ]:
        expected = Fraction((env["a"] + env["b"]) * (env["c"] - env["d"]))
        assert t_q1.eval_tree(env) == expected
        assert eval_prefix(pre_q1, env) == expected
        assert eval_postfix(post_q1, env) == expected

    print("[PASS] 1. Expression trees (main & Quiz 1): prefix/postfix & stack evaluation verified.")


# =============================================================================
# 2. Planar Embedding Face Degrees (Combinatorial Half-Edge Rotation System)
# =============================================================================
def trace_faces(rotation_ccw: dict, twin: dict):
    """
    Given a planar embedding's CCW cyclic order of outgoing half-edges (darts)
    at each vertex and the twin map (d -> opposite dart of same edge),
    trace all face boundary walks.
    For a dart d from u -> v, next dart along the face on the left of d is:
      next_face_dart(d) = prev_ccw_at(v, twin[d])  (i.e. CW next from twin[d]).
    """
    vertex_of = {}
    prev_ccw = {}
    for v, darts in rotation_ccw.items():
        k = len(darts)
        for i, d in enumerate(darts):
            vertex_of[d] = v
            prev_ccw[d] = darts[(i - 1) % k]

    visited = set()
    faces = []
    for d in list(twin.keys()):
        if d in visited:
            continue
        cyc = []
        cur = d
        while cur not in visited:
            visited.add(cur)
            cyc.append(cur)
            cur = prev_ccw[twin[cur]]
        faces.append(cyc)
    return faces


def verify_face_degrees_and_dual():
    # -------------------------------------------------------------------------
    # Scene 3: 4-vertex connected planar graph with 1 self-loop + 1 pendant edge
    # Triangle v1-v2-v3 (e1=v1v2, e2=v2v3, e3=v3v1),
    # Self-loop e4 at v1 (outside triangle, enclosing 1-degree face),
    # Pendant edge e5 = v3-v4 (sticking out into outer face).
    # Coordinates (screen y-down -> mathematical CCW):
    #   v1=(0,1) top, v2=(-1,-1) bottom-left, v3=(1,-1) bottom-right, v4=(2.2,-1) right
    #   loop e4 above v1: departs v1 up-left (e4a), returns up-right (e4b)
    # CCW cyclic order around each vertex:
    #   v1: [e1_12 (down-left), e3_13 (down-right), e4b (up-right), e4a (up-left)]
    #   v2: [e2_23 (right), e1_21 (up-right)]
    #   v3: [e3_31 (up-left), e2_32 (left), e5_34 (right)]
    #   v4: [e5_43 (left)]
    # -------------------------------------------------------------------------
    rot_s3 = {
        "v1": ["e1_12", "e3_13", "e4b", "e4a"],
        "v2": ["e2_23", "e1_21"],
        "v3": ["e3_31", "e2_32", "e5_34"],
        "v4": ["e5_43"],
    }
    twin_s3 = {
        "e1_12": "e1_21", "e1_21": "e1_12",
        "e2_23": "e2_32", "e2_32": "e2_23",
        "e3_13": "e3_31", "e3_31": "e3_13",
        "e4a": "e4b",     "e4b": "e4a",
        "e5_34": "e5_43", "e5_43": "e5_34",
    }
    faces_s3 = trace_faces(rot_s3, twin_s3)
    degs_s3 = sorted(len(f) for f in faces_s3)
    n3, m3, r3 = 4, 5, len(faces_s3)
    assert r3 == 3, f"Expected 3 faces, got {r3}: {faces_s3}"
    assert degs_s3 == [1, 3, 6], f"Expected face degrees [1, 3, 6], got {degs_s3}"
    assert sum(degs_s3) == 2 * m3
    assert n3 - m3 + r3 == 2

    # Verify pendant edge e5 appears TWICE on the same face (outer face, deg=6)
    outer_s3 = [f for f in faces_s3 if len(f) == 6][0]
    assert "e5_34" in outer_s3 and "e5_43" in outer_s3
    # Verify self-loop e4 has 1 dart in deg-1 face and 1 dart in deg-6 outer face
    loop_face = [f for f in faces_s3 if len(f) == 1][0]
    assert (loop_face[0] in ("e4a", "e4b")) and (twin_s3[loop_face[0]] in outer_s3)

    print(f"[PASS] 2. S03 Face degrees verified: n={n3}, m={m3}, r={r3}, degs={degs_s3}, sum={sum(degs_s3)}=2m.")

    # -------------------------------------------------------------------------
    # Scene 4: Dual graph of 4-cycle v1-v2-v3-v4-v1 + diagonal v1-v3
    # Coordinates (math y-up):
    #   v1=(0,1) top, v2=(-1.3,0) left, v3=(0,-1) bottom, v4=(1.3,0) right
    # Edges: e1=v1v2, e2=v2v3, e3=v3v4, e4=v4v1, e5=v1v3 (diagonal)
    # CCW around each vertex:
    #   v1: [e1_12 (down-left), e5_13 (down), e4_14 (down-right)]
    #   v2: [e2_23 (down-right), e1_21 (up-right)]
    #   v3: [e3_34 (up-right), e5_31 (up), e2_32 (up-left)]
    #   v4: [e4_41 (up-left), e3_43 (down-left)]
    # -------------------------------------------------------------------------
    rot_s4 = {
        "v1": ["e1_12", "e5_13", "e4_14"],
        "v2": ["e2_23", "e1_21"],
        "v3": ["e3_34", "e5_31", "e2_32"],
        "v4": ["e4_41", "e3_43"],
    }
    twin_s4 = {
        "e1_12": "e1_21", "e1_21": "e1_12",
        "e2_23": "e2_32", "e2_32": "e2_23",
        "e3_34": "e3_43", "e3_43": "e3_34",
        "e4_14": "e4_41", "e4_41": "e4_14",
        "e5_13": "e5_31", "e5_31": "e5_13",
    }
    faces_s4 = trace_faces(rot_s4, twin_s4)
    n4, m4, r4 = 4, 5, len(faces_s4)
    assert r4 == 3 and n4 - m4 + r4 == 2

    # Map each dart to its face name: R1 (contains e1_12), R2 (contains e4_41), R0 (deg 4 outer)
    face_name = {}
    for f in faces_s4:
        if len(f) == 4:
            nm = "R0"
        elif "e1_12" in f or "e2_23" in f:
            nm = "R1"
        else:
            nm = "R2"
        for d in f:
            face_name[d] = nm

    # Build dual multigraph edges: one dual edge per primal edge connecting its two incident faces
    primal_edges = [
        ("e1", "e1_12", "e1_21"),
        ("e2", "e2_23", "e2_32"),
        ("e3", "e3_34", "e3_43"),
        ("e4", "e4_14", "e4_41"),
        ("e5", "e5_13", "e5_31"),
    ]
    dual_edges = []
    dual_deg = {"R1": 0, "R2": 0, "R0": 0}
    for ename, d1, d2 in primal_edges:
        u, v = face_name[d1], face_name[d2]
        dual_edges.append((ename, tuple(sorted((u, v)))))
        dual_deg[u] += 1
        dual_deg[v] += 1

    pair_counts = {}
    for _, pair in dual_edges:
        pair_counts[pair] = pair_counts.get(pair, 0) + 1

    assert pair_counts == {("R0", "R1"): 2, ("R0", "R2"): 2, ("R1", "R2"): 1}, pair_counts
    assert dual_deg == {"R1": 3, "R2": 3, "R0": 4}, dual_deg
    assert len(dual_deg) == r4  # n* = r = 3
    assert len(dual_edges) == m4  # m* = m = 5
    assert sum(dual_deg.values()) == 2 * m4

    # Quiz 2: Simple connected planar graph with n=6, m=9
    nq2, mq2 = 6, 9
    rq2 = mq2 - nq2 + 2
    assert rq2 == 5
    # Sanity check simple planar bound: m <= 3n - 6 -> 9 <= 12 holds
    assert mq2 <= 3 * nq2 - 6
    n_star_q2, m_star_q2 = rq2, mq2
    assert (n_star_q2, m_star_q2) == (5, 9)

    print(f"[PASS] 3. S04 Dual graph & Quiz 2 verified: n*={r4}, m*={m4}, degs={dual_deg}, pairs={pair_counts}; Quiz2 (n*,m*)={(n_star_q2, m_star_q2)}.")


# =============================================================================
# 3. Vertex Coloring & Exact Chromatic Number
# =============================================================================
def has_k_coloring(vertices, edges, k):
    for col in product(range(k), repeat=len(vertices)):
        cmap = dict(zip(vertices, col))
        if all(cmap[u] != cmap[v] for u, v in edges):
            return cmap
    return None


def chromatic_number(vertices, edges):
    for k in range(1, len(vertices) + 1):
        sol = has_k_coloring(vertices, edges, k)
        if sol is not None:
            return k, sol
    raise RuntimeError("unreachable")


def verify_coloring():
    # Scene 5: Wheel graph W_4 (center v0 + 4-cycle v1-v2-v3-v4-v1)
    v_w4 = ["v0", "v1", "v2", "v3", "v4"]
    e_w4 = [
        ("v0", "v1"), ("v0", "v2"), ("v0", "v3"), ("v0", "v4"),
        ("v1", "v2"), ("v2", "v3"), ("v3", "v4"), ("v4", "v1"),
    ]
    assert len(v_w4) == 5 and len(e_w4) == 8
    # Verify K_3 subgraph {v0, v1, v2}
    for u, v in [("v0", "v1"), ("v1", "v2"), ("v0", "v2")]:
        assert (u, v) in e_w4 or (v, u) in e_w4
    assert has_k_coloring(v_w4, e_w4, 2) is None
    chi_w4, _ = chromatic_number(v_w4, e_w4)
    assert chi_w4 == 3
    # Verify our exact presentation coloring: v0=红(0), v1=v3=金(1), v2=v4=白(2)
    pres_col = {"v0": "红", "v1": "金", "v2": "白", "v3": "金", "v4": "白"}
    assert all(pres_col[u] != pres_col[v] for u, v in e_w4)

    # Quiz 3: 5-cycle C_5
    v_c5 = ["v1", "v2", "v3", "v4", "v5"]
    e_c5 = [("v1", "v2"), ("v2", "v3"), ("v3", "v4"), ("v4", "v5"), ("v5", "v1")]
    assert has_k_coloring(v_c5, e_c5, 2) is None
    chi_c5, sol_c5 = chromatic_number(v_c5, e_c5)
    assert chi_c5 == 3
    q3_col = {"v1": 1, "v2": 2, "v3": 1, "v4": 2, "v5": 3}
    assert all(q3_col[u] != q3_col[v] for u, v in e_c5)

    print(f"[PASS] 4. Coloring verified: chi(W_4)={chi_w4} (proper 3-coloring OK); chi(C_5)={chi_c5} (no 2-coloring, sample={sol_c5}).")


if __name__ == "__main__":
    verify_expr_trees()
    verify_face_degrees_and_dual()
    verify_coloring()
    print("=== ALL EP19 MATHEMATICAL VERIFICATIONS 100% PASS ===")
