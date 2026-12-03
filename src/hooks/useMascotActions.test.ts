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

  it('cycles all three gestures with 15–25 seconds of rest and no immediate repeat', () => {
    const { result } = renderHook(() => useMascotActions(defaults));
    tick(3_000);
    expect(result.current.action).toBe('tea');
    tick(MASCOT_ACTION_DURATION.tea);
    tick(14_999);
    expect(result.current.action).toBeNull();
    tick(1);
    expect(result.current.action).toBe('aroma');
    vi.mocked(Math.random).mockReturnValue(0.9999);
    tick(MASCOT_ACTION_DURATION.aroma);
    tick(24_998);
    expect(result.current.action).toBeNull();
    tick(2);
    expect(result.current.action).toBe('meditate');
    tick(MASCOT_ACTION_DURATION.meditate);
    tick(25_000);
    expect(result.current.action).not.toBe('meditate');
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
});
