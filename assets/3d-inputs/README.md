# TripoSR source images

Drop one front or three-quarter view PNG, JPG, or WebP reference image in this folder and push it to GitHub. The `Generate AI 3D assets` workflow runs the pinned TripoSR image-to-3D code on a GitHub-hosted CPU runner, validates each GLB, builds the Pages copy, and commits the generated model back to the same branch.

Current starter reference: `blaze-reference.png` (the default SlotBrawl hero).

## What is and isn't stored here

- The input image, generator workflow, and generated `.glb` outputs are versioned in this repository. The CPU workflow patches TripoSR's marching-cubes step to use scikit-image, so it does not need a compiled CUDA extension.
- The TripoSR source revision is pinned in the workflow. Its pretrained checkpoint is downloaded by the runner from the upstream model host when needed and cached by GitHub Actions; model weights are intentionally not committed to this game repository.
- This is image-to-3D, not prompt-to-mesh. Start from a clean, single-character image with a plain background.
- The CPU job can take several minutes. Outputs are static, unrigged meshes; review them in the game and add/retarget animation separately if needed.

The upstream TripoSR source and checkpoint are released under MIT according to its repository. Check licenses for any other model or reference asset before using it in a release.
