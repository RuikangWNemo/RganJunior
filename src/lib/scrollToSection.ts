// All chapter entry points share one scroll request, including router hash updates.
let lastTarget: HTMLElement | null = null;
let lastRequest = -Infinity;
export function scrollToSection(target: HTMLElement) {
  const now = performance.now();
  if (target === lastTarget && now - lastRequest < 120) return;
  lastTarget = target;
  lastRequest = now;
  window.dispatchEvent(new Event('rgan:smooth-scroll-sync'));
  const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  const anchor = document.querySelector<HTMLElement>('[data-editorial-nav-anchor]');
  const nav = document.querySelector<HTMLElement>('.editorial-section-nav');
  if (anchor && nav) {
    const headerHeight = Number.parseFloat(getComputedStyle(nav).top) || 64;
    const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || headerHeight + nav.offsetHeight + 16;
    // The first chapter must not pull the chapter bar back out of its sticky position.
    const top = Math.max(
      window.scrollY + target.getBoundingClientRect().top - margin,
      window.scrollY + anchor.getBoundingClientRect().top - headerHeight,
    );
    window.scrollTo({ top: Math.max(0, top), behavior });
  } else {
    target.scrollIntoView?.({ behavior, block: 'start' });
  }
}
