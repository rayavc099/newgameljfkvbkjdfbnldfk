#!/usr/bin/env python3
"""Use scikit-image marching cubes so TripoSR can run without a CUDA extension."""
from __future__ import annotations

import sys
from pathlib import Path

OLD_IMPORT = "from torchmcubes import marching_cubes"
NEW_IMPORT = '''from skimage.measure import marching_cubes as skimage_marching_cubes


def marching_cubes(volume, level):
    vertices, faces, _, _ = skimage_marching_cubes(
        volume.detach().cpu().numpy(), level=float(level)
    )
    return torch.from_numpy(vertices.astype(np.float32)), torch.from_numpy(faces.astype(np.int64))'''


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("usage: patch_triposr_cpu.py /path/to/TripoSR/tsr/models/isosurface.py")
    path = Path(sys.argv[1])
    source = path.read_text(encoding="utf-8")
    if OLD_IMPORT not in source:
        raise SystemExit(f"Expected upstream torchmcubes import not found in {path}")
    path.write_text(source.replace(OLD_IMPORT, NEW_IMPORT, 1), encoding="utf-8")
    print(f"Patched {path} to use CPU-compatible scikit-image marching cubes")


if __name__ == "__main__":
    main()
