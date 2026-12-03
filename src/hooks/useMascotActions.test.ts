import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MASCOT_ACTION_DURATION, useMascotActions } from './useMascotActions';

describe('automatic vector mascot gestures', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    vi.spyOn(Math, 'random').mockReturnValue(0);
  });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });
  const defaults = { active: true, reducedMotion: false };
  const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  it('starts a first gesture automatically and leaves interpolation to the SVG timeline', () => {
    const { result } = renderHook(() => useMascotActions(defaults));
    tick(2_999);
    expect(result.current.action).toBeNull();
    tick(1);
    expect(result.current.action).toBe('tea');
    const state = result.current;
    tick(6_000);
    expect(result.current).toBe(state);
    tick(1_200);
    expect(result.current.action).toBeNull();
    expect(vi.getTimerCount()).toBe(1);
  });

  it('cycles all four gestures with 8–12 seconds of rest and no immediate repeat', () => {
    const { result } = renderHook(() => useMascotActions(defaults));
    tick(3_000);
    expect(result.current.action).toBe('tea');
    tick(MASCOT_ACTION_DURATION.tea);
    tick(7_999);
    expect(result.current.action).toBeNull();
    tick(1);
    expect(result.current.action).toBe('aroma');
    vi.mocked(Math.random).mockReturnValue(0.9999);
    tick(MASCOT_ACTION_DURATION.aroma);
    tick(11_998);
    expect(result.current.action).toBeNull();
    tick(2);
    expect(result.current.action).toBe('meditate');
    tick(MASCOT_ACTION_DURATION.meditate);
    tick(12_000);
    expect(result.current.action).toBe('fly');
    tick(MASCOT_ACTION_DURATION.fly);
    tick(12_000);
    expect(result.current.action).not.toBe('fly');
    expect(result.current.action).not.toBeNull();
  });

  it('pauses idle and gesture clocks offscreen and resumes remaining time', () => {
    const { result, rerender } = renderHook((props) => useMascotActions(props), { initialProps: defaults });
    tick(1_000);
    rerender({ ...defaults, active: false });
    tick(60_000);
    expect(result.current.action).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    rerender(defaults);
    tick(2_000);
    expect(result.current.action).toBe('tea');
    tick(2_000);
    rerender({ ...defaults, active: false });
    tick(60_000);
    expect(result.current.action).toBe('tea');
    rerender(defaults);
    tick(5_199);
    expect(result.current.action).toBe('tea');
    tick(1);
    expect(result.current.action).toBeNull();
  });

  it('does not autoplay with reduced motion and hides an ongoing gesture immediately', () => {
    const { result, rerender } = renderHook((props) => useMascotActions(props), {
      initialProps: { ...defaults, reducedMotion: true },
    });
    tick(60_000);
    expect(result.current.action).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    rerender(defaults);
    tick(3_000);
    expect(result.current.action).toBe('tea');
    rerender({ ...defaults, reducedMotion: true });
    expect(result.current.action).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('clears its single pending timer on unmount', () => {
    const { unmount } = renderHook(() => useMascotActions(defaults));
    tick(3_000);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
  it('finishes its one-time growth before starting the automatic gesture cycle', () => {
    const { result, rerender } = renderHook((props) => useMascotActions(props), {
      initialProps: { ...defaults, intro: true },
    });
    expect(result.current.growing).toBe(true);
    tick(1_000);
    rerender({ ...defaults, intro: true, active: false });
    tick(60_000);
    expect(result.current.growing).toBe(true);
    rerender({ ...defaults, intro: true });
    tick(4_199);
    expect(result.current.growing).toBe(true);
    tick(1);
    expect(result.current.growing).toBe(false);
    tick(3_000);
    expect(result.current.action).toBe('tea');
    tick(MASCOT_ACTION_DURATION.tea);
    tick(8_000);
    expect(result.current.growing).toBe(false);
    expect(result.current.action).toBe('aroma');
  });

  it('chooses a probabilistic click gesture without restarting a gesture already running', () => {
    const { result } = renderHook(() => useMascotActions(defaults));
    vi.mocked(Math.random).mockReturnValue(0.9);
    act(() => { expect(result.current.interact()).toBe('idle'); });
    expect(result.current.action).toBeNull();
    tick(600);
    vi.mocked(Math.random).mockReturnValue(0);
    act(() => { expect(result.current.interact()).toBe('tea'); });
    expect(result.current.action).toBe('tea');
    const run = result.current.run;
    act(() => { expect(result.current.interact()).toBeNull(); });
    tick(600);
    act(() => { expect(result.current.interact()).toBe('tea'); });
    expect(result.current.run).toBe(run);
    tick(6_600);
    expect(result.current.action).toBeNull();
  });

  it('skips growth safely if reduced motion is enabled during emergence', () => {
    const { result, rerender } = renderHook((props) => useMascotActions(props), {
      initialProps: { ...defaults, intro: true },
    });
    tick(2_000);
    rerender({ ...defaults, intro: true, reducedMotion: true });
    expect(result.current.growing).toBe(false);
    expect(result.current.action).toBeNull();
    act(() => { expect(result.current.interact()).toBe('idle'); });
    rerender({ ...defaults, intro: true });
    expect(result.current.growing).toBe(false);
  });

  it('keeps embedded mascots idle until clicked and finishes the selected gesture', () => {
    const { result } = renderHook(() => useMascotActions({ ...defaults, autoplay: false }));
    tick(60000);
    expect(result.current.action).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    act(() => { result.current.interact(); });
    expect(result.current.action).toBe('tea');
    tick(MASCOT_ACTION_DURATION.tea);
    expect(result.current.action).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

});
