# Mascot Tea Actions Implementation Plan

> Execute inline in this session using executing-plans; approved design: docs/plans/2026-12-03-mascot-tea-actions-design.md.

**Goal:** A recognizable orange mascot that occasionally drinks tea, smells tea or meditates, with manual action selection.

**Architecture:** Transparent AI-generated keyframes in a local sprite sheet. A small playback hook owns idle/action state, visibility and motion preference. HeroMascotStage preserves the community link and adds sibling controls. A focused stylesheet owns frame presentation and transitions.

**Tech Stack:** React, TypeScript, existing CSS and Vitest; built-in imagegen for assets.

## Tasks

- [ ] Generate and visually inspect a 6-column, 3-row sheet using src/assets/mascot-full.png as the identity reference. Preserve the raw output and derive a web-sized transparent asset under src/assets/mascot-actions/. Reject clipping or unreadable actions.
- [ ] Implement src/hooks/useMascotActions.ts: idle delay 15000 + Math.random() * 10000; one cancellable playback timeout; manual selection restarts playback; visibility pauses time; reduced motion disables automatic playback and shows a static pose; failed asset keeps original visible.
- [ ] Modify src/components/home/HeroMascotStage.tsx and add HeroMascotStage.css: fixed-size transparent frame window, original idle image, three 44px-minimum action buttons outside the link, localized labels and selected feedback. Avoid layout shift and keep original tooltip behavior.
- [ ] Add focused behavioral tests for auto cadence, action completion/restart, visibility suspension, reduced motion and cleanup. Extend component tests for controls/link/fallback behavior.
- [ ] Run npm run test, npm run typecheck:app, npm run lint and npm run build locally. Inspect desktop/mobile in a browser, check every action and reduced motion. Record evidence and leave a local preview.
