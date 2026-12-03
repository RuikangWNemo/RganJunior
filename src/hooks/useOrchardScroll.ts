import { useLayoutEffect, type RefObject } from 'react';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

export function orchardScrollFrame(distance: number, height: number, reduced = false) {
  const progress = reduced ? 0 : clamp(distance / Math.max(height * 0.9, 1));
  return {
    progress,
    // 先上移再渐隐，让阅读有停留，逆向滚动完整还原。
    copyOpacity: 1 - smooth(clamp((progress - 0.16) / 0.8)),
    mascotOpacity: 1 - smooth(clamp((progress - 0.23) / 0.77)),
    copyY: -progress * height * 0.28,
    mascotY: -progress * height * 0.2,
    fieldY: -Math.pow(progress, 1.25) * height * 0.085,
    branchY: -progress * height * 0.43,
  };
}

export function useOrchardScroll(runwayRef: RefObject<HTMLDivElement>, heroRef: RefObject<HTMLElement>) {
  useLayoutEffect(() => {
    const runway = runwayRef.current;
    const hero = heroRef.current;
    if (!runway || !hero) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const grid = hero.querySelector<HTMLElement>('.home-hero-grid');
    let frame = 0;
    let lastHeight = 0;
    let lastProgress = -1;
    const update = () => {
      frame = 0;
      const value = orchardScrollFrame(-runway.getBoundingClientRect().top, window.innerHeight, reduced.matches);
      if (lastProgress === value.progress) return;
      lastProgress = value.progress;
      hero.style.setProperty('--orchard-progress', value.progress.toFixed(4));
      hero.style.setProperty('--orchard-copy-opacity', value.copyOpacity.toFixed(4));
      hero.style.setProperty('--orchard-mascot-opacity', value.mascotOpacity.toFixed(4));
      hero.style.setProperty('--orchard-copy-y', `${value.copyY.toFixed(2)}px`);
      hero.style.setProperty('--orchard-mascot-y', `${value.mascotY.toFixed(2)}px`);
      hero.style.setProperty('--orchard-field-y', `${value.fieldY.toFixed(2)}px`);
      hero.style.setProperty('--orchard-branch-y', `${value.branchY.toFixed(2)}px`);
      if (grid) grid.inert = value.progress > 0.72;
    };
    // 原生滚动 + 每帧一次读取，不劫持滚轮、不引入滚动延迟。
    const schedule = () => {
      if (!frame && !document.hidden) frame = requestAnimationFrame(update);
    };
    const resize = () => {
      const height = hero.offsetHeight;
      if (height !== lastHeight) {
        lastHeight = height;
        runway.style.setProperty('--orchard-height', `${height}px`);
      }
      lastProgress = -1;
      schedule();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(hero);
    resize();
    cancelAnimationFrame(frame);
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', resize);
    reduced.addEventListener('change', resize);
    document.addEventListener('visibilitychange', schedule);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', resize);
      reduced.removeEventListener('change', resize);
      document.removeEventListener('visibilitychange', schedule);
      if (grid) grid.inert = false;
    };
  }, [runwayRef, heroRef]);
}
