#!/usr/bin/env python3
"""Color metrics for Penisilin v3 rework stills (L colour order 3 Des 11:55).

Targets per still: colorful >= 70, sat >= 0.30, lum_std >= 55, P5-P95 >= 180,
lum_mean >= 120. (Reference Timeless: colorful 67.7-90.9, lum_std ~58, P5-P95 ~195.)
colorful = Hasler & Suesstrunk; sat = mean (max-min)/max; lum = Rec.709 luma.
Usage: python3 scripts/measure-color.py <image...>"""
import sys
import numpy as np
from PIL import Image

TARGETS = {"colorful": 70.0, "sat": 0.30, "lum_std": 55.0, "p5p95": 180.0, "lum_mean": 120.0}


def measure(p):
    im = np.asarray(Image.open(p).convert("RGB")).astype(float)
    R, G, B = im[:, :, 0], im[:, :, 1], im[:, :, 2]
    rg = R - G
    yb = 0.5 * (R + G) - B
    colorful = float(np.sqrt(rg.std() ** 2 + yb.std() ** 2) + 0.3 * np.sqrt(rg.mean() ** 2 + yb.mean() ** 2))
    mx = im.max(axis=2)
    mn = im.min(axis=2)
    sat = float(np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0).mean())
    lum = 0.2126 * R + 0.7152 * G + 0.0722 * B
    p5, p95 = np.percentile(lum, 5), np.percentile(lum, 95)
    return {"colorful": round(colorful, 1), "sat": round(sat, 2),
            "lum_mean": round(float(lum.mean()), 1), "lum_std": round(float(lum.std()), 1),
            "p5p95": round(float(p95 - p5), 0)}


def main(argv):
    print(f"{'file':28s} {'colorful':>9s} {'sat':>5s} {'lum_mean':>8s} {'lum_std':>7s} {'P5-P95':>6s}  gate")
    for p in argv:
        m = measure(p)
        ok = all(m[k] >= TARGETS[k] for k in TARGETS)
        hits = sum(m[k] >= TARGETS[k] for k in TARGETS)
        print(f"{p[-28:]:28s} {m['colorful']:9.1f} {m['sat']:5.2f} {m['lum_mean']:8.1f} "
              f"{m['lum_std']:7.1f} {m['p5p95']:6.0f}  {'PASS' if ok else f'{hits}/5'}")


if __name__ == "__main__":
    main(sys.argv[1:])
