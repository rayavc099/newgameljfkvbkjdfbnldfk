#!/usr/bin/env python3
"""Normalize a TripoSR GLB to a standing, Y-up SlotBrawl character."""
from __future__ import annotations

import argparse
import math
from pathlib import Path

import trimesh

TARGET_HEIGHT = 1.65


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()

    loaded = trimesh.load(args.source, force="scene")
    if isinstance(loaded, trimesh.Scene):
        mesh = loaded.dump(concatenate=True)
    else:
        mesh = loaded
    if not isinstance(mesh, trimesh.Trimesh) or mesh.is_empty:
        raise SystemExit(f"No triangle mesh found in {args.source}")

    # Match the orientation used by TripoSR's official Gradio demo.
    mesh.apply_transform(trimesh.transformations.rotation_matrix(-math.pi / 2, [1, 0, 0]))
    mesh.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, [0, 1, 0]))
    # For TripoSR's inferred chibi pose, the head-to-foot axis lies along Z
    # after the demo conversion; this quarter-turn makes it Y-up in the game.
    mesh.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, [1, 0, 0]))
    # Marching cubes can emit zero-area triangles; remove them before export.
    mesh.update_faces(mesh.nondegenerate_faces())
    mesh.remove_unreferenced_vertices()

    extents = mesh.bounds[1] - mesh.bounds[0]
    if extents[1] <= 1e-6:
        raise SystemExit(f"Mesh has no usable Y-up height: {extents.tolist()}")
    mesh.apply_scale(TARGET_HEIGHT / float(extents[1]))
    bounds = mesh.bounds
    mesh.apply_translation(
        [
            -float((bounds[0, 0] + bounds[1, 0]) / 2),
            -float(bounds[0, 1]),
            -float((bounds[0, 2] + bounds[1, 2]) / 2),
        ]
    )

    args.destination.parent.mkdir(parents=True, exist_ok=True)
    args.destination.write_bytes(mesh.export(file_type="glb"))
    print(
        f"Normalized {args.source} -> {args.destination}; "
        f"{len(mesh.vertices):,} vertices, {len(mesh.faces):,} triangles, "
        f"height={mesh.extents[1]:.3f}"
    )


if __name__ == "__main__":
    main()
