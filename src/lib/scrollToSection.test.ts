import { afterEach, expect, it, vi } from 'vitest';
import { scrollToSection } from './scrollToSection';
afterEach(() => vi.restoreAllMocks());
it('coalesces click and router requests without restarting the movement', () => {
  const target = document.createElement('section');
  target.scrollIntoView = vi.fn();
  const clock = vi.spyOn(performance, 'now').mockReturnValue(1000);
  scrollToSection(target);
  clock.mockReturnValue(1010);
  scrollToSection(target);
  expect(target.scrollIntoView).toHaveBeenCalledTimes(1);
  expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
  clock.mockReturnValue(2000);
  scrollToSection(target);
  expect(target.scrollIntoView).toHaveBeenCalledTimes(2);
});
it('respects reduced motion', () => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
  const target = document.createElement('section');
  target.scrollIntoView = vi.fn();
  scrollToSection(target);
  expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' });
});
it('keeps the chapter bar pinned when returning to the first section', () => {
  const anchor = document.createElement('div');
  anchor.dataset.editorialNavAnchor = '';
  anchor.getBoundingClientRect = () => ({ top: 900 } as DOMRect);
  const nav = document.createElement('nav');
  nav.className = 'editorial-section-nav';
  nav.style.top = '72px';
  const target = document.createElement('section');
  target.style.scrollMarginTop = '152px';
  target.getBoundingClientRect = () => ({ top: 960 } as DOMRect);
  document.body.append(anchor, nav, target);
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  try {
    scrollToSection(target);
    expect(scroll).toHaveBeenCalledWith({ top: window.scrollY + 828, behavior: 'smooth' });
  } finally { anchor.remove(); nav.remove(); target.remove(); }
});
