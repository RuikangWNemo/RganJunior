import { useEffect, useRef, useState } from 'react';

export const MASCOT_ACTIONS = ['tea', 'aroma', 'meditate'] as const;
export type MascotAction = (typeof MASCOT_ACTIONS)[number];

// 关键帧在举杯、品茶和放杯处稍作停顿，形成一段完整的小动作。
const FRAME_DELAYS: Record<MascotAction, readonly number[]> = {
  tea: [450, 350, 500, 850, 350, 700],
  aroma: [500, 450, 650, 900, 450, 650],
  meditate: [650, 650, 850, 950, 700, 700],
};

type Playback = { action: MascotAction | null; frame: number; run: number };

export function useMascotActions({
  active,
  ready,
  reducedMotion,
}: { active: boolean; ready: boolean; reducedMotion: boolean }) {
  const [playback, setPlayback] = useState<Playback>({ action: null, frame: 0, run: 0 });
  const pending = useRef<{ key: string; remaining: number } | null>(null);
  const lastAction = useRef<MascotAction | null>(null);

  useEffect(() => {
    if (!ready || reducedMotion) {
      pending.current = null;
      return;
    }
    if (!active) return;

    const { action, frame, run } = playback;
    const key = `${run}:${action ?? 'idle'}:${frame}`;
    if (pending.current?.key !== key) {
      pending.current = {
        key,
        remaining: action ? FRAME_DELAYS[action][frame] : 15_000 + Math.random() * 10_000,
      };
    }
    const startedAt = performance.now();
    const remaining = pending.current.remaining;
    const timeout = window.setTimeout(() => {
      pending.current = null;
      if (!action) {
        const choices = MASCOT_ACTIONS.filter((choice) => choice !== lastAction.current);
        const next = choices[Math.floor(Math.random() * choices.length)];
        lastAction.current = next;
        setPlayback({ action: next, frame: 0, run: run + 1 });
      } else if (frame < 5) {
        setPlayback({ action, frame: frame + 1, run });
      } else {
        setPlayback({ action: null, frame: 0, run });
      }
    }, remaining);

    // 切到后台或滚出首屏时保留剩余时间，回来后接着播放，不补播旧动作。
    return () => {
      window.clearTimeout(timeout);
      if (pending.current?.key === key) {
        pending.current.remaining = Math.max(0, remaining - (performance.now() - startedAt));
      }
    };
  }, [active, ready, reducedMotion, playback]);

  const selectAction = (action: MascotAction) => {
    lastAction.current = action;
    setPlayback((current) => ({ action, frame: 0, run: current.run + 1 }));
  };

  return {
    action: ready ? playback.action : null,
    frame: reducedMotion ? 3 : playback.frame,
    run: playback.run,
    selectAction,
  };
}
