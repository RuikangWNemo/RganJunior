import { createRef } from 'react';
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useHeroMotion } from './useHeroMotion';

const originalObserver = globalThis.IntersectionObserver;

describe('hero visibility and motion preferences', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.IntersectionObserver = originalObserver;
  });

  it('suspends motion for both offscreen and hidden pages and disconnects on unmount', () => {
    let notify: IntersectionObserverCallback = () => {};
    const disconnect = vi.fn();
    globalThis.IntersectionObserver = class {
      constructor(callback: IntersectionObserverCallback) { notify = callback; }
      observe() {}
      disconnect = disconnect;
    } as unknown as typeof IntersectionObserver;
    let hidden = false;
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    const { result, unmount } = renderHook(() => useHeroMotion(createRef<HTMLElement>()));
    const intersect = (value: boolean) => act(() => notify(
      [{ isIntersecting: value } as IntersectionObserverEntry], {} as IntersectionObserver,
    ));
    expect(result.current.isActive).toBe(true);
    intersect(false);
    expect(result.current.isActive).toBe(false);
    intersect(true);
    expect(result.current.isActive).toBe(true);
    act(() => {
      hidden = true;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.isActive).toBe(false);
    intersect(false);
    act(() => {
      hidden = false;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.isActive).toBe(false);
    intersect(true);
    expect(result.current.isActive).toBe(true);
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('reads reduced motion on the first render and responds to preference changes', () => {
    let notify = () => {};
    const query = {
      ...window.matchMedia('(prefers-reduced-motion: reduce)'),
      matches: true,
      addEventListener: vi.fn((_name: string, callback: () => void) => { notify = callback; }),
      removeEventListener: vi.fn(),
    };
    vi.spyOn(window, 'matchMedia').mockReturnValue(query);
    const { result, unmount } = renderHook(() => useHeroMotion(createRef<HTMLElement>()));
    expect(result.current.prefersReducedMotion).toBe(true);
    act(() => { query.matches = false; notify(); });
    expect(result.current.prefersReducedMotion).toBe(false);
    unmount();
    expect(query.removeEventListener).toHaveBeenCalledWith('change', notify);
  });

  it('does not keep scheduling animation frames after pointer motion has settled', () => {
    const frames: FrameRequestCallback[] = [];
    const request = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    const { result } = renderHook(() => useHeroMotion(createRef<HTMLElement>()));
    expect(request).not.toHaveBeenCalled();
    act(() => result.current.handlePointerLeave());
    expect(frames).toHaveLength(1);
    act(() => frames.shift()!(0));
    expect(frames).toHaveLength(0);
  });
});
