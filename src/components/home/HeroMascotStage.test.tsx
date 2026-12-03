import { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import HeroMascotStage from './HeroMascotStage';

vi.mock('@/hooks/useHeroMotion', () => ({
  useHeroMotion: () => ({
    stageRef: { current: null },
    pointer: { x: 0, y: 0, rotateX: 0, rotateY: 0 },
    expansionProgress: 0,
    handoffProgress: 0,
    prefersReducedMotion: false,
    isActive: true,
    handlePointerMove: () => {},
    handlePointerLeave: () => {},
    handleTouchStart: () => {},
    handleTouchMove: () => {},
    handleTouchEnd: () => {},
  }),
}));

function renderMascotStage() {
  const sectionRef = createRef<HTMLElement>();

  return render(
    <LanguageProvider>
      <HeroMascotStage sectionRef={sectionRef} />
    </LanguageProvider>,
  );
}

describe('HeroMascotStage community tooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.setItem('rgan-lang', 'zh');
  });

  it('renders the main homepage mascot immediately on a first visit', () => {
    renderMascotStage();

    expect(screen.getByRole('link', { name: '在新窗口进入阿柑少年社群' })).toBeInTheDocument();
    expect(document.querySelector('[data-splash-screen]')).not.toBeInTheDocument();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows for three seconds after an initial delay, then repeats after seven hidden seconds', () => {
    renderMascotStage();

    const communityLink = screen.getByRole('link', {
      name: '在新窗口进入阿柑少年社群',
    });

    expect(communityLink).toHaveAttribute('data-tooltip-visible', 'false');

    act(() => vi.advanceTimersByTime(1_999));
    expect(communityLink).toHaveAttribute('data-tooltip-visible', 'false');

    act(() => vi.advanceTimersByTime(1));
    expect(communityLink).toHaveAttribute('data-tooltip-visible', 'true');

    act(() => vi.advanceTimersByTime(3_000));
    expect(communityLink).toHaveAttribute('data-tooltip-visible', 'false');

    act(() => vi.advanceTimersByTime(6_999));
    expect(communityLink).toHaveAttribute('data-tooltip-visible', 'false');

    act(() => vi.advanceTimersByTime(1));
    expect(communityLink).toHaveAttribute('data-tooltip-visible', 'true');
  });

  it('shows immediately while hovered or focused', () => {
    renderMascotStage();

    const communityLink = screen.getByRole('link', {
      name: '在新窗口进入阿柑少年社群',
    });

    fireEvent.mouseEnter(communityLink);
    expect(communityLink).toHaveAttribute('data-tooltip-visible', 'true');

    fireEvent.mouseLeave(communityLink);
    expect(communityLink).toHaveAttribute('data-tooltip-visible', 'false');

    fireEvent.focus(communityLink);
    expect(communityLink).toHaveAttribute('data-tooltip-visible', 'true');

    fireEvent.blur(communityLink);
    expect(communityLink).toHaveAttribute('data-tooltip-visible', 'false');
  });

  it('renders only vector geometry, with no raster frames or action selection controls', () => {
    renderMascotStage();
    expect(screen.getByRole('img', { name: '阿柑少年吉祥物' }).tagName.toLowerCase()).toBe('svg');
    expect(document.querySelector('.home-hero-mascot-stage img')).toBeNull();
    expect(document.querySelector('.home-hero-mascot-stage image')).toBeNull();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'idle');
    act(() => vi.advanceTimersByTime(3_000));
    expect(document.querySelector('.home-mascot-vector')).toHaveAttribute('data-action', 'tea');
    expect(document.querySelector('animate[attributeName="d"]')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '在新窗口进入阿柑少年社群' })).toHaveAttribute('target', '_blank');
  });

  it('keeps an accessible English community link without extra controls', () => {
    localStorage.setItem('rgan-lang', 'en');
    renderMascotStage();
    expect(screen.getByRole('link', { name: 'Open R-Gan Junior Community in a new window' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
