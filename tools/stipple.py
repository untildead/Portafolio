"""Turns the portrait and the cat into 15,439 ink dots each.

Weighted Voronoi stippling: dots drift to the centre of the ink around them, so
dark areas fill evenly and thin lines keep their own dots.
Run:  uv run --with numpy,scipy,pillow tools/stipple.py
Out:  assets/ink/*.bin, little endian, 8 bytes per dot: x u16, y u16, r, g, b, size
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

N = 15439
A = Path(__file__).resolve().parent.parent / "assets"


def stipple(weight, seed, rounds=22):
    h, w = weight.shape
    rng = np.random.default_rng(seed)
    ys, xs = np.nonzero(weight > 0.02)
    ww = weight[ys, xs]
    px = np.column_stack([xs, ys]).astype(float) + 0.5
    pts = px[rng.choice(len(px), N, replace=False, p=ww / ww.sum())]
    for _ in range(rounds):
        idx = cKDTree(pts).query(px, workers=4)[1]
        m = np.bincount(idx, ww, N)
        ok = m > 0
        for k in (0, 1):
            pts[ok, k] = np.bincount(idx, ww * px[:, k], N)[ok] / m[ok]
    return pts


def save(name, pts, rgb, size, w, h):
    out = np.zeros(N, dtype=[("p", "<u2", 2), ("c", "u1", 3), ("s", "u1")])
    out["p"] = np.clip(pts / [w, h] * 65535, 0, 65535)
    out["c"] = rgb
    out["s"] = np.clip(size * 255, 20, 255)
    np.random.default_rng(1).shuffle(out)
    (A / "ink" / name).write_bytes(out.tobytes())


def portrait():
    g = np.asarray(Image.open(A / "portrait.png").convert("L"), float) / 255
    ink = np.clip((0.86 - g) / 0.8, 0, 1)
    near = gaussian_filter(ink, 9)
    pts = stipple(ink / (near + 0.10) ** 0.62, 7)
    h, w = g.shape
    i = np.clip(pts.astype(int), 0, [w - 1, h - 1])
    d = gaussian_filter(ink, 1.2)[i[:, 1], i[:, 0]]
    save("portrait.bin", pts, np.array([12, 11, 10]), 0.62 + 0.38 * d, w, h)


def cat():
    im = Image.open(A / "closing.png").convert("RGBA").crop((0, 420, 1920, 1080)).resize((1280, 440))
    a = np.asarray(im, float) / 255
    al = a[..., 3]
    lum = a[..., :3] @ [0.3, 0.59, 0.11] * al
    edge = np.abs(lum - gaussian_filter(lum, 4))
    pts = stipple(lum ** 1.5 * 0.8 + edge * 2.2 + 0.03 * al, 9)
    h, w = lum.shape
    i = np.clip(pts.astype(int), 0, [w - 1, h - 1])
    c = a[i[:, 1], i[:, 0], :3]
    save("cat.bin", pts, np.clip(c * 1.12 * 255, 0, 255), 0.4 + 0.6 * lum[i[:, 1], i[:, 0]], w, h)


{"portrait": portrait, "cat": cat}[sys.argv[1]]() if len(sys.argv) > 1 else (portrait(), cat())
