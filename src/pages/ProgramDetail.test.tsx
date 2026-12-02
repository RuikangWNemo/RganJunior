import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import ProgramDetail from './ProgramDetail';

vi.mock('@/components/programs/ProgramSessions', () => ({ default: () => null }));

function renderProgramDetail(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageProvider>
        <Routes>
          <Route path="/programs/:programId" element={<ProgramDetail />} />
        </Routes>
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('ProgramDetail', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem('rgan-lang', 'zh');
  });

  it.each([
    ['/programs/life-experience-camp', '阿柑少年生活体验营', '用两天，重新感觉生活', 'life-experience-camp'],
    ['/programs/life-co-creation-camp', '阿柑少年生活共创营', '五天里，我们一起承担', 'life-co-creation-camp'],
    ['/programs/action-group', '阿柑少年日常行动计划', '三个月，把相遇带回日常', 'action-group'],
    ['/programs/public-projects', '青少年研究计划', '从真实问题开始研究', 'public-projects'],
  ])('renders the dedicated content at %s', (path, title, sectionTitle, programId) => {
    const { container } = renderProgramDetail(path);

    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: sectionTitle })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '常见问题' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '留下参与意向' })).toHaveAttribute(
      'href',
      `/programs/inquiry?program=${programId}`,
    );
    expect(screen.getByRole('link', { name: '返回项目总览' })).toHaveAttribute(
      'href',
      `/programs#${programId}`,
    );
    expect(container.querySelector(`[data-schema-id="program-faq-${programId}"]`)).toBeInTheDocument();
  });

  it('distinguishes the completed teacher pilot from upcoming tea activities', () => {
    renderProgramDetail('/programs/action-group');

    expect(screen.getByRole('heading', { name: /Tea for Teachers/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Tea for Families/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Tea Together/ })).toBeInTheDocument();
    expect(screen.getByText(/首个试点学校/)).toBeInTheDocument();
    expect(screen.getByText(/12 位老师和 1 位校长参加，共 13 人/)).toBeInTheDocument();
    expect(screen.getByText(/三碗静心茶/)).toBeInTheDocument();
    expect(screen.getByText(/每月在成都天立国高举办两期/)).toBeInTheDocument();
    expect(screen.getByText(/四川一山幸会文化传播有限公司/)).toBeInTheDocument();
    expect(screen.getByText(/无须购买生态产品/)).toBeInTheDocument();
    expect(screen.getByText(/向在校家庭和有意了解学校的家庭介绍自己的教育理念/)).toBeInTheDocument();
    const gallery = within(screen.getByRole('region', { name: '教师公益茶会相册' }));
    const photos = gallery.getAllByRole('img');
    expect(photos).toHaveLength(7);
    expect(photos[0]).toHaveAccessibleName('成都天立国高教师茶会全员合照');
  });

  it('keeps FAQ answers collapsed until the question is opened', () => {
    renderProgramDetail('/programs/life-experience-camp');

    const question = screen.getByRole('button', { name: '生活体验营适合谁？' });
    expect(question).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(question);
    expect(question).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/第一次接触阿柑少年的 12-18 岁青少年和家庭/)).toBeVisible();
  });

  it('redirects the legacy life-camp route to the co-creation camp', () => {
    renderProgramDetail('/programs/life-camp');

    expect(screen.getByRole('heading', { level: 1, name: '阿柑少年生活共创营' })).toBeInTheDocument();
  });

  it('renders the not-found page for an unknown program', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    renderProgramDetail('/programs/unknown');

    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
    errorSpy.mockRestore();
  });
});
