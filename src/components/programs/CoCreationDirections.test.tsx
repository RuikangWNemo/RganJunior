import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import CoCreationDirections from './CoCreationDirections';

const renderDirections = () => render(<LanguageProvider><CoCreationDirections /></LanguageProvider>);
const pointer = (button: HTMLElement, type: string, pointerType = 'mouse') => {
  const event = new Event(type, { bubbles: true });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  fireEvent(button, event);
};

describe('Co-creation directions', () => {
  beforeEach(() => localStorage.setItem('rgan-lang', 'zh'));

  it('shows five illustrated buttons with descriptions hidden and no numbering', () => {
    const { container } = renderDirections();
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(5);
    for (const button of buttons) expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelectorAll('img')).toHaveLength(5);
    for (const img of container.querySelectorAll('img')) expect(img.src).toContain('-transparent.webp');
    expect(container.textContent).not.toMatch(/0[1-5]/);
    expect(screen.getByText('参与生活体验营、生活共创营和小队任务的设计与现场支持。')).not.toBeVisible();
  });

  it('reveals only the hovered description and hides it on mouse leave', () => {
    renderDirections();
    const buttons = screen.getAllByRole('button');
    pointer(buttons[0], 'pointerover');
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('参与生活体验营、生活共创营和小队任务的设计与现场支持。')).toBeVisible();
    pointer(buttons[0], 'pointerout');
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'false');
    pointer(buttons[3], 'pointerover');
    expect(buttons[3]).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(buttons[3], { key: 'Escape' });
    expect(buttons[3]).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports tap to open, switch, and close without touch hover opening first', () => {
    renderDirections();
    const buttons = screen.getAllByRole('button');
    pointer(buttons[0], 'pointerover', 'touch');
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(buttons[0]);
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(buttons[4]);
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'false');
    expect(buttons[4]).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(buttons[4].getAttribute('aria-controls')!)).toHaveTextContent('参与食物、茶、运动、空间');
    fireEvent.click(buttons[4]);
    expect(buttons[4]).toHaveAttribute('aria-expanded', 'false');
  });

  it('preserves English titles and description content', () => {
    localStorage.setItem('rgan-lang', 'en');
    renderDirections();
    expect(screen.getByRole('heading', { name: 'Ways to Co-create' })).toBeVisible();
    const button = screen.getByRole('button', { name: 'Documentation and Communication' });
    fireEvent.click(button);
    expect(document.getElementById(button.getAttribute('aria-controls')!)).toHaveTextContent('Use writing, film, drawing');
  });
});
