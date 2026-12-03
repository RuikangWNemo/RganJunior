# Homepage mascot actions — 2026-12-03

Approved scope: three short actions (drink tea, smell tea, meditate), manual switching, occasional automatic playback and local preview. No production deployment.

## Assets

- Identity reference: `src/assets/mascot-full.png` (original unchanged).
- `source.png`: transparent 6 × 3 keyframe sheet generated with ChatGPT imagegen using the existing mascot as reference. A refinement removed an extra raised arm.
- Website asset: `src/assets/mascot-actions/tea-sprite.webp`, 1632 × 840, 211544 bytes. Rows are tea/aroma/meditation, each with six 272 × 280 frames.
- `actions-preview.webp`: animated review copy cycling all three actions; the website uses individually controlled frames, not this continuously looping file.

Reproduce the website asset with Pillow: for each row r and column c, crop the source at x=round(c*source.width/6)+24, y=round(r*source.height/3)+14, width=272, height=280; place it into a transparent 1632 × 840 sheet at (c*272,r*280); save as WebP quality=88, method=6. Cropping/encoding only; generated artwork is not manually redrawn.

## Behavior

Original image shown immediately. Once the sprite loads, choose a random action after 15–25 seconds idle (avoid immediate repeats). Tea lasts 3.2 seconds, aroma 3.6 seconds, meditation 4.5 seconds. Buttons interrupt/restart immediately. Pause time while offscreen or hidden and resume remaining time. Reduced motion disables autoplay and displays a static selected pose. Asset errors retain the original and offer retry. Controls are outside the existing community link.

## Verification

- Full existing-plus-feature test suite: 107 files / 443 tests passed before final visibility coverage was added.
- Final focused coverage: action timers, interruption/replay, hidden/offscreen suspension, reduced motion, asset fallback/retry, translated controls, link semantics, real IntersectionObserver wiring, and preference listener cleanup.
- App TypeScript and ESLint checked; full lint has 11 pre-existing react-refresh warnings and no errors.
- Local Vite build checked; existing large-chunk warning remains.
- Browser: desktop 1280 × 720 and mobile 390 × 844, all three controls, no horizontal overflow, mobile targets 60 × 44, reduced-motion static pose, offscreen animation paused and resumed on return, no browser console errors observed.
- Preview: http://127.0.0.1:4175/ (development server; public homepage tested, authenticated editor backend not configured).

These are local checks, not production or physical-device verification.
