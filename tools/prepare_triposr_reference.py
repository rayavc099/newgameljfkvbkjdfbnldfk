#!/usr/bin/env python3
"""Crop a single-subject reference and place it on TripoSR's gray background."""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--foreground-ratio", type=float, default=0.78)
    args = parser.parse_args()
    if not 0.5 <= args.foreground_ratio <= 0.95:
        raise SystemExit("foreground ratio must be between 0.5 and 0.95")

    image = Image.open(args.source).convert("RGB")
    pixels = np.asarray(image, dtype=np.uint8)
    h, w = pixels.shape[:2]
    patch = max(8, min(h, w) // 24)
    corners = np.concatenate(
        [
            pixels[:patch, :patch].reshape(-1, 3),
            pixels[:patch, -patch:].reshape(-1, 3),
            pixels[-patch:, :patch].reshape(-1, 3),
            pixels[-patch:, -patch:].reshape(-1, 3),
        ],
        axis=0,
    )
    source_background = np.median(corners, axis=0).astype(np.uint8)
    distance = np.linalg.norm(pixels.astype(np.float32) - source_background.astype(np.float32), axis=2)
    # TripoSR's --no-remove-bg path composites onto 0.5 gray (127 after uint8 conversion).
    background = np.full(3, 127, dtype=np.uint8)
    ys, xs = np.where(distance > 48)
    if len(xs) == 0:
        raise SystemExit(f"No foreground found in {args.source}")

    x0, x1 = int(xs.min()), int(xs.max()) + 1
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    padding = int(max(x1 - x0, y1 - y0) * 0.07)
    x0, x1 = max(0, x0 - padding), min(w, x1 + padding)
    y0, y1 = max(0, y0 - padding), min(h, y1 + padding)
    crop_pixels = pixels[y0:y1, x0:x1].copy()
    crop_mask = distance[y0:y1, x0:x1] > 48
    crop_pixels[~crop_mask] = background
    subject = Image.fromarray(crop_pixels, mode="RGB")

    source_w, source_h = subject.size
    canvas_side = max(64, int(np.ceil(max(source_w, source_h) / args.foreground_ratio)))
    scale = min(canvas_side * args.foreground_ratio / source_w, canvas_side * args.foreground_ratio / source_h)
    resized = subject.resize((max(1, round(source_w * scale)), max(1, round(source_h * scale))), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (canvas_side, canvas_side), tuple(int(c) for c in background))
    canvas.paste(resized, ((canvas_side - resized.width) // 2, (canvas_side - resized.height) // 2))

    args.destination.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(args.destination, format="PNG", optimize=True)
    print(
        f"Prepared {args.source} -> {args.destination}; "
        f"subject crop {source_w}x{source_h}, canvas {canvas_side}x{canvas_side}, "
        f"background={tuple(int(c) for c in background)}"
    )


if __name__ == "__main__":
    main()
