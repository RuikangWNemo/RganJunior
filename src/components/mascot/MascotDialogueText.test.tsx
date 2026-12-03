import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import MascotDialogueText from './MascotDialogueText';
afterEach(() => vi.useRealTimers());
it('crossfades outgoing text without announcing both lines and cleans up', () => {
  vi.useFakeTimers();
  const { rerender, container, unmount } = render(<MascotDialogueText text="第一句话" reducedMotion={false} />);
  rerender(<MascotDialogueText text="第二句话" reducedMotion={false} />);
  expect(screen.getByText('第二句话')).toBeInTheDocument();
  expect(screen.queryByText('第一句话')).toBeNull();
  expect(container.querySelector('[aria-hidden]')).toHaveAttribute('data-text', '第一句话');
  act(() => vi.advanceTimersByTime(220));
  expect(container.querySelector('[aria-hidden]')).toBeNull();
  rerender(<MascotDialogueText text="第三句话" reducedMotion={false} />);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
it('skips transition layers for reduced motion', () => {
  const { rerender, container } = render(<MascotDialogueText text="你好" reducedMotion />);
  rerender(<MascotDialogueText text="再见" reducedMotion />);
  expect(container.querySelector('[aria-hidden]')).toBeNull();
  expect(container).toHaveTextContent('再见');
});
