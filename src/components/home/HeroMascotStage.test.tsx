import { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import HeroMascotStage from './HeroMascotStage';

const motionState = vi.hoisted(() => ({ reduced: false, active: true }));
vi.mock('@/hooks/useHeroMotion', () => ({
  useHeroMotion: () => ({
    stageRef: { current: null },
    pointer: { x: 0, y: 0, rotateX: 0, rotateY: 0 },
    expansionProgress: 0, handoffProgress: 0,
    prefersReducedMotion: motionState.reduced, isActive: motionState.active,
    handlePointerMove: () => {}, handlePointerLeave: () => {},
    handleTouchStart: () => {}, handleTouchMove: () => {}, handleTouchEnd: () => {},
  }),
}));
function renderMascotStage() {
  return render(<LanguageProvider><HeroMascotStage sectionRef={createRef<HTMLElement>()} /></LanguageProvider>);
}

describe('playful homepage mascot', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    vi.spyOn(Math, 'random').mockReturnValue(0.2);
    localStorage.setItem('rgan-lang', 'zh');
    motionState.reduced = false;
    motionState.active = true;
  });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); localStorage.clear(); });

  it('emerges through a soil mask as a vector, without blocking the rest of the homepage', () => {
    renderMascotStage();
    expect(screen.getByRole('img', { name: '阿柑少年吉祥物' }).tagName.toLowerCase()).toBe('svg');
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'growing');
    expect(document.querySelector('[data-soil="front"]')).toBeInTheDocument();
    expect(document.querySelector('clipPath')).toBeInTheDocument();
    expect(document.querySelector('[data-splash-screen]')).toBeNull();
    expect(document.querySelector('.home-hero-mascot-stage img, .home-hero-mascot-stage image')).toBeNull();
    act(() => vi.advanceTimersByTime(5_200));
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'idle');
    expect(document.querySelector('[data-soil="front"]')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('嗨，我是阿柑');
    act(() => vi.advanceTimersByTime(3_000));
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'tea');
  });

  it('replaces the community link with one accessible play button and replies while growing', () => {
    renderMascotStage();
    const button = screen.getByRole('button', { name: '和阿柑玩一会儿' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).not.toHaveAttribute('href');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    fireEvent.click(button);
    expect(screen.getByRole('status')).toHaveTextContent('等我一下，正在努力破土');
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'growing');
  });

  it('always gives a fresh spoken line on a deliberate tap, including the no-action outcome', () => {
    renderMascotStage();
    act(() => vi.advanceTimersByTime(5_200));
    vi.mocked(Math.random).mockReturnValue(0.9);
    const button = screen.getByRole('button', { name: '和阿柑玩一会儿' });
    fireEvent.click(button);
    const first = screen.getByRole('status').textContent;
    expect(first).toBeTruthy();
    expect(first).not.toContain('嗨，我是阿柑');
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'idle');
    act(() => vi.advanceTimersByTime(600));
    fireEvent.click(button);
    expect(screen.getByRole('status').textContent).not.toBe(first);
  });

  it('can trigger a gesture and lets it finish smoothly even if tapped again', () => {
    renderMascotStage();
    act(() => vi.advanceTimersByTime(5_200));
    fireEvent.click(screen.getByRole('button', { name: '和阿柑玩一会儿' }));
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'tea');
    expect(screen.getByRole('status')).toHaveTextContent('先喝口茶');
    act(() => vi.advanceTimersByTime(600));
    fireEvent.click(screen.getByRole('button', { name: '和阿柑玩一会儿' }));
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'tea');
    expect(screen.getByRole('status')).not.toHaveTextContent('先喝口茶');
    act(() => vi.advanceTimersByTime(6_600));
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'idle');
  });

  it('shows a still mascot immediately for reduced motion, with working playful replies', () => {
    motionState.reduced = true;
    renderMascotStage();
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'idle');
    expect(document.querySelector('[data-growth]')).toBeNull();
    expect(document.querySelector('animateTransform')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '和阿柑玩一会儿' }));
    expect(screen.getByRole('status').textContent).toBeTruthy();
    act(() => vi.advanceTimersByTime(4_800));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('provides English play labels and dialogue', () => {
    localStorage.setItem('rgan-lang', 'en');
    renderMascotStage();
    fireEvent.click(screen.getByRole('button', { name: 'Play with R-Gan' }));
    expect(screen.getByRole('status')).toHaveTextContent('One moment! Growing is hard work.');
  });

  it('cleans up both animation scheduling and speech timers when leaving the page', () => {
    const { unmount } = renderMascotStage();
    fireEvent.click(screen.getByRole('button', { name: '和阿柑玩一会儿' }));
    act(() => vi.advanceTimersByTime(0));
    expect(vi.getTimerCount()).toBe(2);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
  it('offers cape flight on a tap and tells its story in three parts', () => {
    renderMascotStage();
    act(() => vi.advanceTimersByTime(5_200));
    vi.mocked(Math.random).mockReturnValueOnce(0.1).mockReturnValueOnce(0.99);
    fireEvent.click(screen.getByRole('button', { name: '和阿柑玩一会儿' }));
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'fly');
    expect(document.querySelector('[data-mascot-cape]')).toBeInTheDocument();
    const first = screen.getByRole('status').textContent;
    act(() => vi.advanceTimersByTime(3500));
    const second = screen.getByRole('status').textContent;
    expect(second).not.toBe(first);
    act(() => vi.advanceTimersByTime(3500));
    expect(screen.getByRole('status').textContent).not.toBe(second);
    act(() => vi.advanceTimersByTime(3500));
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'idle');
  });

});
