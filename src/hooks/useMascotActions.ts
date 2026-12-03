import { useEffect, useRef, useState } from 'react';

export const MASCOT_ACTIONS = ['tea', 'aroma', 'meditate', 'fly'] as const;
export type MascotAction = (typeof MASCOT_ACTIONS)[number];
export const MASCOT_ACTION_DURATION: Record<MascotAction, number> = {
  tea: 7_200,
  aroma: 8_000,
  meditate: 9_000,
  fly: 10_500,
};
export const MASCOT_FIRST_ACTION_DELAY = 3_000;
export const MASCOT_GROWTH_DURATION = 5_200;
export const MASCOT_CLICK_ACTION_CHANCE = 0.65;
export type MascotReplyKind = MascotAction | 'growing' | 'idle';

type Playback = { growing: boolean; action: MascotAction | null; run: number };

/** Only schedules whole gestures. SVG interpolates motion without React frame updates. */
export function useMascotActions({ active, reducedMotion, intro = false, autoplay = true }: {
  active: boolean;
  reducedMotion: boolean;
  intro?: boolean;
  autoplay?: boolean;
}) {
  const [playback, setPlayback] = useState<Playback>(() => ({
    growing: intro && !reducedMotion, action: null, run: 0,
  }));
  const pending = useRef<{ key: string; remaining: number } | null>(null);
  const queue = useRef<MascotAction[]>(['tea', 'aroma', 'meditate', 'fly']);
  const lastAction = useRef<MascotAction | null>(null);
  const lastInteraction = useRef(-Infinity);

  useEffect(() => {
    if (reducedMotion) {
      pending.current = null;
      // Switching the system preference skips emergence instead of leaving it half buried.
      if (playback.growing || playback.action) {
        setPlayback({ growing: false, action: null, run: Math.max(1, playback.run) });
      }
      return;
    }
    if (!active || (!autoplay && !playback.growing && !playback.action)) return;
    const { growing, action, run } = playback;
    const key = `${run}:${growing ? 'growing' : action ?? 'idle'}`;
    if (pending.current?.key !== key) {
      pending.current = {
        key,
        remaining: growing ? MASCOT_GROWTH_DURATION
          : action ? MASCOT_ACTION_DURATION[action]
          : run === 0 ? MASCOT_FIRST_ACTION_DELAY : 8_000 + Math.random() * 4_000,
      };
    }
    const startedAt = performance.now();
    const remaining = pending.current.remaining;
    const timeout = window.setTimeout(() => {
      pending.current = null;
      if (growing || action) {
        setPlayback({ growing: false, action: null, run });
        return;
      }
      // 每轮四种动作都会出现，点击也不会造成下一次自动播放立即重复。
      if (queue.current.length === 0) {
        const choices = MASCOT_ACTIONS.filter((choice) => choice !== lastAction.current);
        const first = choices[Math.floor(Math.random() * choices.length)];
        queue.current = [first, ...MASCOT_ACTIONS.filter((choice) => choice !== first)];
      }
      if (queue.current[0] === lastAction.current && queue.current.length > 1) {
        queue.current.push(queue.current.shift()!);
      }
      const next = queue.current.shift()!;
      lastAction.current = next;
      setPlayback({ growing: false, action: next, run: run + 1 });
    }, remaining);
    return () => {
      window.clearTimeout(timeout);
      if (pending.current?.key === key) {
        pending.current.remaining = Math.max(0, remaining - (performance.now() - startedAt));
      }
    };
  }, [active, reducedMotion, playback, autoplay]);

  const interact = (): MascotReplyKind | null => {
    const now = performance.now();
    if (!active || now - lastInteraction.current < 500) return null;
    lastInteraction.current = now;
    if (playback.growing && !reducedMotion) return 'growing';
    if (playback.action && !reducedMotion) return playback.action;
    if (reducedMotion || Math.random() >= MASCOT_CLICK_ACTION_CHANCE) return 'idle';
    const choices = MASCOT_ACTIONS.filter((choice) => choice !== lastAction.current);
    const next = choices[Math.floor(Math.random() * choices.length)];
    lastAction.current = next;
    setPlayback((current) => ({ growing: false, action: next, run: current.run + 1 }));
    return next;
  };

  return {
    action: reducedMotion ? null : playback.action,
    growing: !reducedMotion && playback.growing,
    run: playback.run,
    interact,
  };
}
