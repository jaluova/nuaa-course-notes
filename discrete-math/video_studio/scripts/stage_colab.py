#!/usr/bin/env python3
"""
Stage ready Remotion bundles + QC keyframe manifests for Colab Cloud rendering (Lisan Video Studio).
Usage:
  python3 scripts/stage_colab.py ep13 ep14 ep15 --out /tmp/lisan_colab_stage
"""
import argparse
import importlib.util
import json
import shutil
import subprocess
from pathlib import Path

STUDIO = Path("./video_studio")

EP_META = {
    "ep01": ("LisanEp01", "lisan_ep01_principal_normal_forms.mp4"),
    "ep02": ("LisanEp02", "lisan_ep02_propositional_inference.mp4"),
    "ep03": ("LisanEp03", "lisan_ep03_first_order_prenex.mp4"),
    "ep04": ("LisanEp04", "lisan_ep04_relations_hasse.mp4"),
    "ep05": ("LisanEp05", "lisan_ep05_graph_dijkstra.mp4"),
    "ep06": ("LisanEp06", "lisan_ep06_tree_mst_huffman.mp4"),
    "ep07": ("LisanEp07", "lisan_ep07_special_graphs.mp4"),
    "ep08": ("LisanEp08", "lisan_ep08_recurrence.mp4"),
    "ep09": ("LisanEp09", "lisan_ep09_lattice_boolean.mp4"),
    "ep09b": ("LisanEp09b", "lisan_ep09b_is_it_a_lattice.mp4"),
    "ep10": ("LisanEp10", "lisan_ep10_algebra_groups.mp4"),
    "ep11": ("LisanEp11", "lisan_ep11_lattice_boolean_proofs.mp4"),
    "ep12": ("LisanEp12", "lisan_ep12_bipartite_matching.mp4"),
    "ep13": ("LisanEp13", "lisan_ep13_rings_fields_left_comp_group.mp4"),
    "ep14": ("LisanEp14", "lisan_ep14_equivalence_matrix_counting.mp4"),
    "ep15": ("LisanEp15", "lisan_ep15_inclusion_exclusion_set_proofs.mp4"),
    "ep16": ("LisanEp16", "lisan_ep16_fol_counterexample_reductio.mp4"),
    "ep17": ("LisanEp17", "lisan_ep17_relation_matrix_closures.mp4"),
    "ep18": ("LisanEp18", "lisan_ep18_cardinality_bijection_countable.mp4"),
    "ep19": ("LisanEp19", "lisan_ep19_expr_tree_dual_coloring.mp4"),
    "ep20": ("LisanEp20", "lisan_ep20_stars_bars_tiling_nonlinear_rec.mp4"),
    "ep21": ("LisanEp21", "lisan_ep21_subgroups_order_homomorphism.mp4"),
}


def load_keyframes(ep: str):
    qc_path = STUDIO / "scripts" / f"{ep}_qc.py"
    spec = importlib.util.spec_from_file_location(f"{ep}_qc", qc_path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    kfs = [[int(f), str(lbl)] for f, lbl in mod.KEYFRAMES]
    hold_a = kfs[-2][1]
    hold_b = kfs[-1][1]
    return kfs, hold_a, hold_b


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episodes", nargs="+")
    ap.add_argument("--out", required=True)
    ap.add_argument("--manifest-name", default="manifest.json")
    args = ap.parse_args()

    stage = Path(args.out)
    if stage.exists():
        shutil.rmtree(stage)
    stage.mkdir(parents=True, exist_ok=True)

    # Also detect all soundtrack files currently in public/audio so we exclude EVERY other ep's audio!
    all_audio_files = sorted(p.name for p in (STUDIO / "public/audio").glob("*.mp3"))

    jobs = []
    for ep in args.episodes:
        comp_id, mp4_name = EP_META[ep]
        bundle_dir = Path(f"/tmp/lisan_{ep}_bundle")
        if not bundle_dir.exists():
            raise FileNotFoundError(f"Missing bundle {bundle_dir}")
        kfs, hold_a, hold_b = load_keyframes(ep)
        tar_name = f"{ep}_bundle.tar.gz"
        tar_path = stage / tar_name
        keep_mp3 = f"{ep}_soundtrack.mp3"
        tar_cmd = ["tar", "-czf", str(tar_path), "--exclude=public/audio/sfx"]
        for mp3 in all_audio_files:
            if mp3 != keep_mp3:
                tar_cmd.append(f"--exclude=public/audio/{mp3}")
        tar_cmd += ["-C", str(bundle_dir), "."]
        subprocess.run(tar_cmd, check=True)
        size_mb = tar_path.stat().st_size / (1024 * 1024)
        print(f"[STAGED] {ep} ({comp_id}) -> {tar_name} ({size_mb:.1f} MB, {len(kfs)} keyframes, hold={hold_a}/{hold_b})")
        jobs.append({
            "ep": ep,
            "compositionId": comp_id,
            "mp4Name": mp4_name,
            "bundleTar": tar_name,
            "keyframes": kfs,
            "holdA": hold_a,
            "holdB": hold_b,
        })

    manifest_path = stage / args.manifest_name
    manifest_path.write_text(json.dumps({"jobs": jobs}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[OK] Wrote {manifest_path} with {len(jobs)} job(s).")


if __name__ == "__main__":
    main()
