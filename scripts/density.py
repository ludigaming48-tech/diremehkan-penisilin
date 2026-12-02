#!/usr/bin/env python3
"""Density metrics for Penisilin v3 stills — RESTUDY METHOD (FROZEN, 3 Des 2026).

Method (identical to timeless-race/restudy-8/measure_texture.py — do NOT "improve"):
  gray  = PIL convert("L") as float64
  lap_var = var(scipy.ndimage.laplace(gray))   # 4-neighbour [[0,1,0],[1,-4,1],[0,1,0]]
  edge% = mean(hypot(sobel_x, sobel_y) > 120) * 100   # Sobel T=120 FROZEN
  colors = exact unique RGB triples, FULL-RES (no downscale)
  q5    = secondary signal ONLY: 5-bit quantized colors on a 480x270 downscale
          (calibration: ref Timeless 5.1-6.1k, Penisilin v2 1.5-1.7k)
Aggregation: mean / median / percentiles 5/25/50/75/95 across the given frames.
H1 gate (master 1080p, 5-frame mean): edge% >= 6%, lap_var >= 350, colors >= 100k.
Early warning (add props/texture BEFORE anything else): edge < 3% / lap < 200 /
colors < 60k.

Usage:
  python3 density.py <image...>                 # measure stills (jpg/png)
  python3 density.py --video <mp4> [--times t1,t2,...]
                                                # extract frames at times (default:
                                                # 5/25/50/75/95% of duration) then measure
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

EDGE_T = 120.0  # FROZEN by restudy calibration (reproduces parent Canny anchors)

H1 = {"lap_var": 350.0, "edge_pct": 6.0, "colors": 100_000}
WARN = {"lap_var": 200.0, "edge_pct": 3.0, "colors": 60_000}


def measure_frame(png: Path) -> dict:
    img = Image.open(png).convert("RGB")
    arr = np.asarray(img)
    gray = np.asarray(img.convert("L"), dtype=np.float64)
    lap = ndimage.laplace(gray)
    lap_var = float(np.var(lap))
    gx = ndimage.sobel(gray, axis=1)
    gy = ndimage.sobel(gray, axis=0)
    mag = np.hypot(gx, gy)
    edge_pct = float(np.mean(mag > EDGE_T) * 100.0)
    colors = int(len(np.unique(arr.reshape(-1, 3), axis=0)))
    small = np.asarray(img.resize((480, 270), Image.LANCZOS))
    q5 = int(len(np.unique((small // 8).reshape(-1, 3), axis=0)))
    return {"w": int(arr.shape[1]), "h": int(arr.shape[0]),
            "lap_var": round(lap_var, 1), "edge_pct": round(edge_pct, 2),
            "colors": colors, "q5": q5}


def aggregate(rows: list) -> dict:
    out = {}
    for k in ("lap_var", "edge_pct", "colors", "q5"):
        vals = np.array([r[k] for r in rows], dtype=float)
        out[k] = {"mean": round(float(np.mean(vals)), 1 if k != "colors" else 0),
                  "median": round(float(np.median(vals)), 1 if k != "colors" else 0),
                  "p5": round(float(np.percentile(vals, 5)), 1),
                  "p25": round(float(np.percentile(vals, 25)), 1),
                  "p75": round(float(np.percentile(vals, 75)), 1),
                  "p95": round(float(np.percentile(vals, 95)), 1)}
    m = {k: out[k]["mean"] for k in ("lap_var", "edge_pct", "colors")}
    out["h1_pass"] = (m["lap_var"] >= H1["lap_var"] and m["edge_pct"] >= H1["edge_pct"]
                      and m["colors"] >= H1["colors"])
    out["early_warn"] = (m["lap_var"] < WARN["lap_var"] or m["edge_pct"] < WARN["edge_pct"]
                         or m["colors"] < WARN["colors"])
    return out


def video_duration(video: str) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", video], capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def main(argv: list) -> int:
    paths: list[Path] = []
    tmpdir = None
    if "--video" in argv:
        i = argv.index("--video")
        video = argv[i + 1]
        times = None
        if "--times" in argv:
            j = argv.index("--times")
            times = [float(x) for x in argv[j + 1].split(",")]
        if times is None:
            dur = video_duration(video)
            times = [round(dur * p, 2) for p in (0.05, 0.25, 0.50, 0.75, 0.95)]
        tmpdir = tempfile.mkdtemp(prefix="density-frames-")
        for t in times:
            out = Path(tmpdir) / f"f{t}.png"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", video,
                            "-frames:v", "1", str(out)], check=True)
            paths.append(out)
    else:
        paths = [Path(p) for p in argv if not p.startswith("-")]
    if not paths:
        print(__doc__)
        return 2
    rows = []
    print(f"{'file':52s} {'lap_var':>9s} {'edge%':>7s} {'colors':>8s} {'q5':>6s}  gate(H1)")
    allok = True
    for p in paths:
        m = measure_frame(p)
        m["file"] = str(p)
        rows.append(m)
        ok = (m["lap_var"] >= H1["lap_var"] and m["edge_pct"] >= H1["edge_pct"]
              and m["colors"] >= H1["colors"])
        warn = (m["lap_var"] < WARN["lap_var"] or m["edge_pct"] < WARN["edge_pct"]
                or m["colors"] < WARN["colors"])
        allok &= ok
        print(f"{str(p)[-52:]:52s} {m['lap_var']:9.1f} {m['edge_pct']:7.2f} "
              f"{m['colors']:8d} {m['q5']:6d}  {'PASS' if ok else ('WARN' if warn else 'fail')}")
    if len(rows) > 1:
        agg = aggregate(rows)
        print(f"\nAGGREGATE n={len(rows)} (mean / median / p5 / p25 / p75 / p95):")
        for k in ("lap_var", "edge_pct", "colors", "q5"):
            a = agg[k]
            print(f"  {k:8s} mean={a['mean']:<9} median={a['median']:<9} "
                  f"p5={a['p5']:<9} p25={a['p25']:<9} p75={a['p75']:<9} p95={a['p95']}")
        print(f"  H1 (mean edge>=6% / lap>=350 / colors>=100k): "
              f"{'PASS' if agg['h1_pass'] else 'FAIL'}"
              f"{'  <-- EARLY WARNING: tambah prop/tekstur/tulisan' if agg['early_warn'] else ''}")
        if "--json" in argv:
            print(json.dumps({"files": [r["file"] for r in rows], "aggregate": agg}, indent=2))
    return 0 if allok else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
