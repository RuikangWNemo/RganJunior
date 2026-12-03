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

  it('keeps action buttons outside the community link and supports switching and replay', () => {
    renderMascotStage();
    const tea = screen.getByRole('button', { name: '喝茶' });
    expect(tea).toBeDisabled();
    fireEvent.load(document.querySelector('.home-mascot-sprite')!);
    expect(tea).toBeEnabled();
    expect(tea.closest('a')).toBeNull();
    fireEvent.click(tea);
    expect(tea).toHaveAttribute('aria-pressed', 'true');
    expect(document.querySelector('.home-mascot-art')).toHaveAttribute('data-action', 'tea');
    fireEvent.click(screen.getByRole('button', { name: '冥想' }));
    expect(tea).toHaveAttribute('aria-pressed', 'false');
    expect(document.querySelector('.home-mascot-art')).toHaveAttribute('data-action', 'meditate');
    expect(screen.getByRole('link', { name: '在新窗口进入阿柑少年社群' })).toHaveAttribute('target', '_blank');
  });

  it('falls back to the original mascot if loading fails and supports retry', () => {
    renderMascotStage();
    fireEvent.error(document.querySelector('.home-mascot-sprite')!);
    expect(document.querySelector('.home-mascot-art')).toHaveAttribute('data-action', 'idle');
    expect(screen.getByRole('button', { name: '喝茶' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '重新加载小动作' }));
    fireEvent.load(document.querySelector('.home-mascot-sprite')!);
    expect(screen.getByRole('button', { name: '喝茶' })).toBeEnabled();
  });

  it('provides English action labels', () => {
    localStorage.setItem('rgan-lang', 'en');
    renderMascotStage();
    expect(screen.getByRole('group', { name: 'Orange mascot actions' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sip tea' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Savour' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Breathe' })).toBeInTheDocument();
  });
});
