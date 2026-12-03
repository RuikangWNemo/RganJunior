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
    const sectionRef = createRef<HTMLElement>();
    const { result, unmount } = renderHook(() => useHeroMotion(sectionRef));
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

  it('avoids a competing scroll subscription when the orchard owns scroll motion', () => {
    const listen = vi.spyOn(window, 'addEventListener');
    const sectionRef = createRef<HTMLElement>();
    const { result } = renderHook(() => useHeroMotion(sectionRef, false));
    expect(listen.mock.calls.some(([event]) => event === 'scroll')).toBe(false);
    expect(result.current.scrollProgress).toBe(0);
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
    const sectionRef = createRef<HTMLElement>();
    const { result, unmount } = renderHook(() => useHeroMotion(sectionRef));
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
  it('drives separate scenery depths across the whole hero and settles after leaving', () => {
    const section = document.createElement('section');
    section.className = 'orchard-hero';
    const layer = document.createElement('div');
    layer.dataset.pointerDepth = '18';
    section.append(layer);
    const stage = document.createElement('div');
    section.append(stage);
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 1000, height: 800 } as DOMRect);
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => { frames.push(callback); return frames.length; });
    const surface = { current: section };
    const { result, unmount } = renderHook(() => useHeroMotion(surface, false));
    Object.defineProperty(result.current.stageRef, 'current', { value: stage, writable: true });
    const move = (x: number) => {
      const event = new MouseEvent('pointermove', { clientX: x, clientY: 400 });
      Object.defineProperty(event, 'pointerType', { value: 'mouse' });
      act(() => section.dispatchEvent(event));
      for (let n = 0; frames.length && n < 100; n++) act(() => frames.shift()!(n * 16));
    };
    move(100);
    expect(result.current.pointer.x).toBeLessThan(-10);
    expect(layer.style.transform).toMatch(/translate3d\(-14/);
    move(900);
    expect(result.current.pointer.x).toBeGreaterThan(10);
    expect(layer.style.transform).toMatch(/translate3d\(14/);
    act(() => section.dispatchEvent(new Event('pointerleave')));
    for (let n = 0; frames.length && n < 100; n++) act(() => frames.shift()!(n * 16));
    expect(Math.abs(result.current.pointer.x)).toBeLessThan(.1);
    expect(frames).toHaveLength(0);
    unmount();
  });

});
