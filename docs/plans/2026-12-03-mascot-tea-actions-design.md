# Homepage mascot tea actions

Approved in chat on 2026-12-03: keep the Pa Pa Gan mandarin mascot identity and existing community link. Add drinking tea, enjoying tea aroma and meditation. Play one short action after a random 15–25 second idle interval; provide three small manual controls beneath the mascot. Return to idle after each action. Pause when offscreen or the document is hidden. Respect reduced motion with a static action pose and no automatic playback.

Use ChatGPT image generation for transparent reference-derived keyframes, packaged as a small local sprite asset. Keep the original mascot as the initial and error fallback. Fixed image geometry prevents layout shift. New controls are siblings of the community link, with keyboard focus and translated accessible names. No runtime generation service or new dependency.

Validate frame transparency and alignment, manual interruption, timer cleanup, reduced motion, visibility pause, image failure, community link, desktop and mobile layout, app typecheck, tests, lint and local build. No production deployment in this task.
