import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { orchardScrollFrame, useOrchardScroll } from './useOrchardScroll';

describe('orchard scroll choreography', () => {
  it('keeps one scheduled frame, skips unchanged writes, and cancels on route exit', () => {
    const frames = new Map<number, FrameRequestCallback>();
    let nextFrame = 0;
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
      frames.set(++nextFrame, callback);
      return nextFrame;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(id => { frames.delete(id); });
    const hero = document.createElement('section');
    const runway = document.createElement('div');
    const heroRef = { current: hero };
    const runwayRef = { current: runway };
    const writes = vi.spyOn(hero.style, 'setProperty');
    const { rerender, unmount } = renderHook(() => useOrchardScroll(runwayRef, heroRef));
    try {
      expect(frames.size).toBe(0);
      const initialWrites = writes.mock.calls.length;
      rerender();
      act(() => {
        window.dispatchEvent(new Event('scroll'));
        window.dispatchEvent(new Event('scroll'));
      });
      expect(frames.size).toBe(1);
      act(() => {
        const pending = [...frames.values()];
        frames.clear();
        pending.forEach(callback => callback(0));
      });
      expect(writes).toHaveBeenCalledTimes(initialWrites);
      act(() => { window.dispatchEvent(new Event('scroll')); });
      unmount();
      expect(frames.size).toBe(0);
      act(() => { window.dispatchEvent(new Event('scroll')); });
      expect(frames.size).toBe(0);
    } finally {
      unmount();
      vi.restoreAllMocks();
    }
  });
  it('preserves content on entry and during overscroll', () => {
    expect(orchardScrollFrame(-50, 800)).toEqual(orchardScrollFrame(0, 800));
    expect(orchardScrollFrame(0, 800).copyOpacity).toBe(1);
  });
  it('moves foreground faster than scenery while text fades before the mascot', () => {
    const middle = orchardScrollFrame(360, 800);
    expect(middle.branchY).toBeLessThan(middle.copyY);
    expect(middle.copyY).toBeLessThan(middle.fieldY);
    expect(middle.copyOpacity).toBeGreaterThan(0);
    expect(middle.copyOpacity).toBeLessThan(middle.mascotOpacity);
    expect(middle.mascotOpacity).toBeLessThan(1);
  });
  it('finishes the fade, clamps progress, and restores precisely on reverse scroll', () => {
    expect(orchardScrollFrame(2000, 800).copyOpacity).toBe(0);
    expect(orchardScrollFrame(2000, 800).mascotOpacity).toBe(0);
    expect(orchardScrollFrame(2000, 800).progress).toBe(1);
    expect(orchardScrollFrame(0, 800).copyY).toBe(-0);
  });
  it('disables parallax and fading when reduced motion is enabled', () => {
    expect(orchardScrollFrame(600, 800, true)).toEqual(orchardScrollFrame(0, 800));
  });
});
