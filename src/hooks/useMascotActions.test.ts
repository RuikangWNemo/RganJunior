import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useMascotActions } from './useMascotActions';

describe('mascot action playback', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    vi.spyOn(Math, 'random').mockReturnValue(0);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const defaults = { active: true, ready: true, reducedMotion: false };
  const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  it('waits at least 15 seconds, plays once, returns to idle and avoids repeating the last action', () => {
    const { result } = renderHook(() => useMascotActions(defaults));
    tick(14_999);
    expect(result.current.action).toBeNull();
    tick(1);
    expect(result.current.action).toBe('tea');
    for (const delay of [450, 350, 500, 850, 350]) tick(delay);
    expect(result.current.frame).toBe(5);
    tick(700);
    expect(result.current.action).toBeNull();
    tick(15_000);
    expect(result.current.action).toBe('aroma');
  });

  it('allows the idle interval to reach 25 seconds', () => {
    vi.mocked(Math.random).mockReturnValue(0.9999);
    const { result } = renderHook(() => useMascotActions(defaults));
    tick(24_998);
    expect(result.current.action).toBeNull();
    tick(2);
    expect(result.current.action).not.toBeNull();
  });

  it('interrupts an action and restarts the same action without old timers taking over', () => {
    const { result } = renderHook(() => useMascotActions(defaults));
    act(() => result.current.selectAction('tea'));
    tick(450);
    expect(result.current.frame).toBe(1);
    act(() => result.current.selectAction('meditate'));
    tick(350);
    expect(result.current.action).toBe('meditate');
    expect(result.current.frame).toBe(0);
    tick(300);
    expect(result.current.frame).toBe(1);
    act(() => result.current.selectAction('meditate'));
    expect(result.current.frame).toBe(0);
    tick(649);
    expect(result.current.frame).toBe(0);
    tick(1);
    expect(result.current.frame).toBe(1);
  });

  it('pauses both idle and action clocks while offscreen or hidden', () => {
    const { result, rerender } = renderHook((props) => useMascotActions(props), { initialProps: defaults });
    tick(5_000);
    rerender({ ...defaults, active: false });
    tick(60_000);
    expect(result.current.action).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    rerender(defaults);
    tick(10_000);
    expect(result.current.action).toBe('tea');
    tick(200);
    rerender({ ...defaults, active: false });
    tick(60_000);
    expect(result.current.frame).toBe(0);
    rerender(defaults);
    tick(249);
    expect(result.current.frame).toBe(0);
    tick(1);
    expect(result.current.frame).toBe(1);
  });

  it('does not autoplay with reduced motion and lets manual selection show a static pose', () => {
    const { result } = renderHook(() => useMascotActions({ ...defaults, reducedMotion: true }));
    tick(60_000);
    expect(result.current.action).toBeNull();
    act(() => result.current.selectAction('aroma'));
    expect(result.current.action).toBe('aroma');
    expect(result.current.frame).toBe(3);
    tick(60_000);
    expect(result.current.action).toBe('aroma');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('retains the original when the sprite is unavailable and clears timers on unmount', () => {
    const { result, rerender, unmount } = renderHook((props) => useMascotActions(props), {
      initialProps: { ...defaults, ready: false },
    });
    tick(60_000);
    expect(result.current.action).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    rerender(defaults);
    act(() => result.current.selectAction('tea'));
    expect(result.current.action).toBe('tea');
    rerender({ ...defaults, ready: false });
    expect(result.current.action).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    rerender(defaults);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
