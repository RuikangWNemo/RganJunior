import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { emptySession, getProgramCatalog, type ProgramProduct } from '@/services/programs';
import ProgramSessions, { isPastSession, SessionShare } from './ProgramSessions';
vi.mock('@/services/programs', async importOriginal => ({ ...await importOriginal<object>(), getProgramCatalog: vi.fn(), resolveProgramPhotos: vi.fn().mockResolvedValue({}) }));
const product: ProgramProduct = { id: 'product', program_id: 'life-co-creation-camp', name_zh: '自然共创', name_en: 'Nature', is_active: true, sort_order: 0, updated_at: '' };
const past = { ...emptySession(product.id), id: 'past', slug: 'summer-camp', title_zh: '夏日生活共创营', status: 'published' as const, phase: 'past' as const, registration_state: 'closed' as const, links: [{ kind: 'recruitment' as const, label_zh: '原招募资料', label_en: '', href: '/community-stories/invite' }, { kind: 'registration' as const, label_zh: '旧报名入口', label_en: '', href: 'https://example.com/register' }] };
function renderSessions() { return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><LanguageProvider initialLanguage="zh"><ProgramSessions programId="life-co-creation-camp" /></LanguageProvider></MemoryRouter></QueryClientProvider>); }
beforeEach(() => vi.clearAllMocks());
it('shows one compact history row without empty upcoming groups or single-theme filters', async () => {
  vi.mocked(getProgramCatalog).mockResolvedValue({ products: [product], sessions: [past] });
  renderSessions();
  expect(await screen.findByRole('heading', { name: '夏日生活共创营' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '查看活动：夏日生活共创营' })).toHaveAttribute('href', '/programs/sessions/summer-camp');
  expect(screen.queryByRole('heading', { name: '即将开展' })).not.toBeInTheDocument();
  expect(screen.queryByRole('group', { name: '主题与产品分类' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: '旧报名入口' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '复制转发链接' })).not.toBeInTheDocument();
  expect(screen.queryByRole('img')).not.toBeInTheDocument();
});
it('hides the entire section when this program has no activities, even if themes exist', async () => {
  vi.mocked(getProgramCatalog).mockResolvedValue({ products: [product], sessions: [{ ...past, product_id: 'unrelated' }] });
  const { container } = renderSessions();
  await waitFor(() => expect(getProgramCatalog).toHaveBeenCalled());
  expect(container).toBeEmptyDOMElement();
  expect(screen.queryByText('全部主题')).not.toBeInTheDocument();
});
it('filters only themes containing activities and keeps other records accessible', async () => {
  vi.mocked(getProgramCatalog).mockResolvedValue({
    products: [product, { ...product, id: 'other', name_zh: '另一主题' }, { ...product, id: 'empty', name_zh: '空主题' }],
    sessions: [past, { ...past, id: 'other-session', product_id: 'other', slug: 'other-session', title_zh: '另一场活动' }],
  });
  renderSessions();
  fireEvent.click(await screen.findByRole('button', { name: '另一主题' }));
  expect(screen.queryByRole('heading', { name: '夏日生活共创营' })).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: '另一场活动' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '空主题' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '全部主题' }));
  expect(screen.getByRole('heading', { name: '夏日生活共创营' })).toBeInTheDocument();
});
it('keeps a retry action when data fails rather than treating errors as an empty catalog', async () => {
  vi.mocked(getProgramCatalog).mockRejectedValue(new Error('offline'));
  renderSessions();
  expect(await screen.findByRole('alert', {}, { timeout: 3000 })).toHaveTextContent('营期资料暂时无法读取');
  expect(screen.getByRole('button', { name: '重试' })).toBeInTheDocument();
});
it('classifies elapsed dates as past even before an administrator changes phase', () => {
  expect(isPastSession({ ...past, phase: 'upcoming', ends_on: '2026-10-01' }, '2026-10-17')).toBe(true);
  expect(isPastSession({ ...past, phase: 'upcoming', ends_on: '2026-10-17' }, '2026-10-17')).toBe(false);
});
it('provides a manual copy fallback when clipboard is unavailable', async () => {
  vi.mocked(getProgramCatalog).mockResolvedValue({ products: [product], sessions: [past] });
  render(<LanguageProvider initialLanguage="zh"><SessionShare session={past} /></LanguageProvider>); fireEvent.click(screen.getByRole('button', { name: '复制转发链接' }));
  expect(await screen.findByRole('textbox', { name: '转发链接' })).toHaveValue(`${window.location.origin}/programs/sessions/summer-camp`);
});
