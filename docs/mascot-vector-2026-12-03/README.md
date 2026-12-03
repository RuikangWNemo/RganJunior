# Automatic vector mascot — 2026-12-03

Supersedes the sprite prototype in `docs/mascot-actions-2026-12-03/`. The user rejected the raster appearance, discrete motion and selection buttons, requesting crisp vector rendering, very smooth motion and occasional automatic gestures only.

## Implementation

- `mascotVectorPaths.ts`: cubic paths traced from the ORIGINAL `mascot-full.png`, not the generated sprite. Body/leaf/face keep the reference proportions. `scripts/mascot/trace-original.py` regenerates paths using locally installed OpenCV and numpy; this is an authoring tool, never a runtime/build dependency.
- `MascotVector.tsx`: native inline SVG, no embedded bitmap. Cup, face, leaf and breath move continuously with transforms; only two short arm paths change shape. All gesture elements share the SVG timeline. All gesture endpoints return to the same idle geometry. Component is memoized to avoid re-rendering during pointer interpolation.
- `useMascotActions.ts`: first tea after 3 seconds, then 15–25 seconds rest between gestures. Tea 7.2s, aroma 8s, meditation 9s. Every three-gesture round includes all actions; no consecutive repeat at round boundaries. One timeout for a whole gesture, no frame-by-frame React state and no selection controls.
- Offscreen/document-hidden pauses both native timeline and remaining scheduler time. Reduced motion displays the static original-style vector.
- `useHeroMotion.ts`: pointer RAF now stops when settled, restarting on pointer input. Original community link and tooltip remain intact.
- Existing sprite and earlier review assets are retained as historical artifacts only, not imported by the homepage.

## Review artifacts

`index.html` and the three `.svg` files are standalone vector review copies. They loop the gestures continuously to aid inspection; the homepage has rest intervals. Regenerate:

```sh
npx tsx --tsconfig tsconfig.app.json docs/mascot-vector-2026-12-03/export-preview.tsx
```

The static renderer emits expected useLayoutEffect server warnings for this export; exported animation begins are explicitly replaced with native SVG start times. No React hydration or runtime is included in review files.

## Validation

- Local browser, full first automatic tea sequence: 625 sampled frames over about 10.4 seconds; median frame interval 16.7ms, p95 17.6ms, zero intervals over 50ms. 319 distinct interpolated arm geometries, compared with the old six-frame sequence. This is a current-machine browser measurement, not a guarantee for all devices.
- First full suite: 106 files / 443 tests passed; two files failed to load because local disk returned ENOSPC during concurrent build. Both affected files were rerun separately: 2 files / 5 tests passed. Thus all 108 files were covered across runs.
- App TypeScript and targeted ESLint passed. Local production-mode build passed with the existing large-chunk warning.
- No production deployment or remote build performed. Unrelated ongoing homepage/orchard/program edits are not part of this change.
- Final focused rerun: 3 files / 13 tests passed; final local build succeeded.
- Browser final checks: 390px DOM viewport has no horizontal overflow, no action controls and no bitmap descendants; old sprite resource requests = 0. Reduced motion gives idle SVG, zero gesture elements and paused native timeline. Scrolling offscreen pauses the SVG; returning resumes it. Three gesture midpoints visually inspected via the standalone review page; temporary seek and emulation settings were reset afterwards.
- React performance review: memoized vector subtree, stable path constants, no animation dependency added, bounded event-driven pointer interpolation, no per-frame gesture state update. Only two short path shapes and their stroke colors require paint interpolation; other gesture parts use transforms/opacity.
