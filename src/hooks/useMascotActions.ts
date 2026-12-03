import { useEffect, useRef, useState } from 'react';

export const MASCOT_ACTIONS = ['tea', 'aroma', 'meditate'] as const;
export type MascotAction = (typeof MASCOT_ACTIONS)[number];
export const MASCOT_ACTION_DURATION: Record<MascotAction, number> = {
  tea: 7_200,
  aroma: 8_000,
  meditate: 9_000,
};
export const MASCOT_FIRST_ACTION_DELAY = 3_000;

type Playback = { action: MascotAction | null; run: number };

/** Only schedules whole gestures. SVG interpolates motion without React frame updates. */
export function useMascotActions({ active, reducedMotion }: {
  active: boolean;
  reducedMotion: boolean;
}) {
  const [playback, setPlayback] = useState<Playback>({ action: null, run: 0 });
  const pending = useRef<{ key: string; remaining: number } | null>(null);
  const queue = useRef<MascotAction[]>(['tea', 'aroma', 'meditate']);
  const lastAction = useRef<MascotAction | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      pending.current = null;
      return;
    }
    if (!active) return;
    const { action, run } = playback;
    const key = `${run}:${action ?? 'idle'}`;
    if (pending.current?.key !== key) {
      pending.current = {
        key,
        remaining: action ? MASCOT_ACTION_DURATION[action]
          : run === 0 ? MASCOT_FIRST_ACTION_DELAY : 15_000 + Math.random() * 10_000,
      };
    }
    const startedAt = performance.now();
    const remaining = pending.current.remaining;
    const timeout = window.setTimeout(() => {
      pending.current = null;
      if (action) {
        setPlayback({ action: null, run });
        return;
      }
      // 每轮三种动作都会出现；轮与轮之间不连续重复同一个动作。
      if (queue.current.length === 0) {
        const choices = MASCOT_ACTIONS.filter((choice) => choice !== lastAction.current);
        const first = choices[Math.floor(Math.random() * choices.length)];
        queue.current = [first, ...MASCOT_ACTIONS.filter((choice) => choice !== first)];
      }
      const next = queue.current.shift()!;
      lastAction.current = next;
      setPlayback({ action: next, run: run + 1 });
    }, remaining);
    return () => {
      window.clearTimeout(timeout);
      if (pending.current?.key === key) {
        pending.current.remaining = Math.max(0, remaining - (performance.now() - startedAt));
      }
    };
  }, [active, reducedMotion, playback]);

  return { action: reducedMotion ? null : playback.action, run: playback.run };
}
