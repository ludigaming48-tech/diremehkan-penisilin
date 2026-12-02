#!/usr/bin/env python3
"""Density metrics for Penisilin v3 stills (REBUILD-V3-DESIGN §6.5 gate).
lap_var = variance of the Laplacian (grayscale); edge% = share of pixels whose
Sobel gradient magnitude exceeds EDGE_T; colors = unique RGB colors.
Pure numpy + PIL (no OpenCV). Targets: lap_var >= 300, edge >= 6%, colors >= 12000.
Calibrated 3 Des 2026 against parent's numbers: ref Timeless S1 lap_var 358 /
edge 7.53% / 24.826 colors; Kentang v3 221 / 1.45% / 2.899 colors.
Usage: python3 density.py <image-or-video-frame...>  (jpg/png; or use --frame to
extract a frame from a video with ffmpeg first)
"""
import sys
import numpy as np
from PIL import Image

EDGE_T = 100.0  # Sobel magnitude threshold (0-255 scale, 3x3 kernels)


def metrics(path):
    im = np.asarray(Image.open(path).convert("RGB")).astype(np.float64)
    g = (0.299 * im[:, :, 0] + 0.587 * im[:, :, 1] + 0.114 * im[:, :, 2])
    # Laplacian (4-neighbour) via shifts
    lap = (np.roll(g, 1, 0) + np.roll(g, -1, 0) + np.roll(g, 1, 1) + np.roll(g, -1, 1) - 4 * g)
    lap = lap[1:-1, 1:-1]
    lap_var = float(np.var(lap))
    # Sobel (standard 3x3 kernels on padded grayscale)
    gp = np.pad(g, 1)
    gx = (gp[:-2, 2:] + 2 * gp[1:-1, 2:] + gp[2:, 2:]) - (gp[:-2, :-2] + 2 * gp[1:-1, :-2] + gp[2:, :-2])
    gy = (gp[2:, :-2] + 2 * gp[2:, 1:-1] + gp[2:, 2:]) - (gp[:-2, :-2] + 2 * gp[:-2, 1:-1] + gp[:-2, 2:])
    mag = np.sqrt(gx * gx + gy * gy)
    edge = float(np.mean(mag > EDGE_T) * 100)
    # unique colors on a 480x270 downscale: raw full-res JPEG noise inflates the count
    # (v2 full-res already shows 63k); downscaled counts track the parent's numbers
    # (ref S1 ~24.8k, Kentang v3 ~2.9k) and stay discriminating
    small = np.asarray(Image.open(path).convert("RGB").resize((480, 270), Image.LANCZOS))
    colors = len(np.unique(small.reshape(-1, 3), axis=0))
    # secondary palette-richness signal: 5-bit quantized colors on the same downscale
    # (calibration 3 Des 2026: ref Timeless 5.1-6.1k, Penisilin v2 1.5-1.7k)
    colors_q5 = len(np.unique((small // 8).reshape(-1, 3), axis=0))
    return lap_var, edge, colors, colors_q5


if __name__ == "__main__":
    print(f"{'file':60s} {'lap_var':>9s} {'edge%':>7s} {'colors':>8s} {'q5':>6s}  gate")
    allok = True
    for p in sys.argv[1:]:
        lv, ed, co, q5 = metrics(p)
        ok = lv >= 300 and ed >= 6 and co >= 12000
        allok &= ok
        print(f"{p[-60:]:60s} {lv:9.1f} {ed:7.2f} {co:8d} {q5:6d}  {'PASS' if ok else 'FAIL'}")
    sys.exit(0 if allok else 1)
