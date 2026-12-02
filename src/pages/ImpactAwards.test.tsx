import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import ImpactAwards from './ImpactAwards';

function renderImpactAwards() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/impact/awards']}>
        <LanguageProvider>
          <ImpactAwards />
        </LanguageProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ImpactAwards', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem('rgan-lang', 'zh');
  });

  it('renders verified competition, publication, and forum records', async () => {
    renderImpactAwards();

    expect(await screen.findByRole('heading', { name: 'CTB 全球青年研究创新论坛' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'YSA Journal 论文发表' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '克莱蒙生态文明国际论坛' })).toBeInTheDocument();
    expect(screen.getByText('从 2,000 多支队伍中晋级全球论坛的 72 支队伍之一')).toBeInTheDocument();
    expect(screen.getByText('留有 Most Popular Project 奖牌照片记录')).toBeInTheDocument();
    expect(screen.queryByText(/3.6%/)).not.toBeInTheDocument();
    expect(document.getElementById('ctb-global-forum')).toHaveTextContent('CTB 全球青年研究创新论坛');
    expect(document.getElementById('ysa-journal')).toHaveTextContent('YSA Journal 论文发表');
    expect(document.getElementById('claremont-eco-forum')).toHaveTextContent('克莱蒙生态文明国际论坛');
    expect(screen.getByText('初步调研关注 11-15 岁青少年')).toBeInTheDocument();
    const exhibitionSection = screen.getByRole('region', { name: '近期荣誉与参展记录' });
    const exhibitions = within(exhibitionSection);
    expect(exhibitions.getAllByRole('heading', { level: 3 }).map((item) => item.textContent)).toEqual([
      '上海纽约大学展览',
      'John Locke 全球写作竞赛·公共政策组嘉许',
      '山西平遥国际摄影大展',
    ]);
    expect(exhibitions.getAllByRole('img')).toHaveLength(19);
    expect(screen.getByText(/Agan 是阿柑少年的曾用英文名/)).toBeInTheDocument();
    expect(exhibitions.getByText(/青衿瞳：我们追求的样子/)).toHaveTextContent('山西平遥武庙展区');
    expect(exhibitions.getByText(/^没有限定题材，孩子们用自己的眼睛/)).toBeInTheDocument();
    expect(exhibitionSection.compareDocumentPosition(screen.getByRole('heading', { name: 'CTB 全球青年研究创新论坛' })))
      .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(exhibitions.getByRole('link', { name: '阅读双语展文《学会扎根》（PDF）' })).toHaveAttribute(
      'href',
      '/images/activities/nate-learning-to-be-rooted.pdf',
    );
  });

  it('shows the certificate and three essay pages as images without a PDF download', () => {
    renderImpactAwards();

    const award = screen.getByRole('heading', { name: /John Locke 全球写作竞赛/ }).closest('article')!;
    const record = within(award);
    expect(record.getByText(/10 月 3 日，他获颁 Commendation/)).toBeInTheDocument();
    expect(record.getByText('据 Shiv Nadar School 的参赛报道，本届竞赛收到来自 183 个国家的 100,227 份投稿，约 17.5% 入围。')).toBeInTheDocument();
    expect(record.getByText('Commendation 是赛后授予的嘉许。The Hockaday School 将这一等级描述为约前 10% 的作品。')).toBeInTheDocument();
    expect(record.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      'https://www.johnlockeinstitute.com/prize-winners',
    ]);
    expect(record.getAllByRole('img').map((image) => image.getAttribute('src'))).toEqual([
      '/images/activities/john-locke-2026-certificate.webp',
      '/images/activities/john-locke-2026-essay-page-1.webp',
      '/images/activities/john-locke-2026-essay-page-2.webp',
      '/images/activities/john-locke-2026-essay-page-3.webp',
    ]);
    expect(award.querySelector('a[href$=".pdf"]')).toBeNull();
    fireEvent.click(record.getByRole('button', { name: /放大照片：参赛论文第 2 页/ }));
    const viewer = within(screen.getByRole('dialog', { name: /John Locke 全球写作竞赛/ }));
    expect(viewer.getByRole('img')).toHaveAttribute('draggable', 'false');
    expect(viewer.getByText(/带水印的网页预览/)).toBeInTheDocument();
    expect(viewer.queryByRole('link', { name: /打开高清图/ })).toBeNull();
  });

  it('leads with the NYU introductory panels and closes Pingyao with a readable participant poster', () => {
    renderImpactAwards();

    const nyu = within(screen.getByRole('region', { name: '上海纽约大学展览相册' }));
    expect(nyu.getAllByRole('listitem').map((page) => within(page).getAllByRole('img').length)).toEqual([2, 1, 1, 1]);
    expect(nyu.getAllByRole('img').slice(0, 2).map((image) => image.getAttribute('alt'))).toEqual([
      '「盖娅共域 2026：再·生」双语展览前言',
      '「盖娅共域 2026：再·生」展览海报',
    ]);
    const pingyao = within(screen.getByRole('region', { name: '山西平遥国际摄影大展相册' }));
    expect(pingyao.getAllByRole('img').filter((image) => image.getAttribute('src')?.includes('pingyao-ye-yizhen-'))).toHaveLength(4);
    expect(pingyao.getByText(/从铁牛村社区食堂走出来/)).toBeInTheDocument();
    expect(pingyao.getAllByRole('img').at(-1)).toHaveAttribute('src', '/images/activities/pingyao-participant-poster.webp');
    fireEvent.click(pingyao.getByRole('button', { name: /放大照片：.*参展名单/ }));
    const viewer = within(screen.getByRole('dialog', { name: '山西平遥国际摄影大展' }));
    expect(viewer.getByRole('link', { name: '在新标签页打开高清图' })).toHaveAttribute(
      'href',
      '/images/activities/pingyao-participant-poster.webp',
    );
  });

  it('keeps Ye Yizhen’s creation note with her Pingyao photographs', () => {
    renderImpactAwards();

    const gallery = within(screen.getByRole('region', { name: '山西平遥国际摄影大展相册' }));
    fireEvent.click(gallery.getByRole('button', { name: /放大照片：石头围成的小池塘/ }));
    const viewer = within(screen.getByRole('dialog', { name: '山西平遥国际摄影大展' }));
    expect(viewer.getByText('阿柑宝贝叶已臻的摄影作品（2）')).toBeInTheDocument();
    expect(viewer.getByText(/这个苔藓是我妈妈做手工用的假苔藓/)).toBeInTheDocument();
  });

  it('allows each NYU cover image to open individually from the paired first page', () => {
    renderImpactAwards();

    const nyu = within(screen.getByRole('region', { name: '上海纽约大学展览相册' }));
    const firstPage = within(nyu.getAllByRole('listitem')[0]);
    fireEvent.click(firstPage.getByRole('button', { name: /放大照片：.*展览海报/ }));
    const viewer = within(screen.getByRole('dialog', { name: '上海纽约大学展览' }));
    expect(viewer.getByRole('img')).toHaveAttribute('src', '/images/activities/nyu-shanghai-exhibition-poster.webp');
    fireEvent.click(viewer.getByRole('button', { name: '上一张照片' }));
    expect(viewer.getByRole('img')).toHaveAttribute('src', '/images/activities/nyu-shanghai-exhibition-preface.webp');
  });

  it('opens and browses the high-resolution Pingyao photographs and returns focus', async () => {
    renderImpactAwards();

    const trigger = screen.getByRole('button', { name: /放大照片：《铁牛村的夏日夕阳》/ });
    fireEvent.click(trigger);
    const viewer = within(screen.getByRole('dialog', { name: '山西平遥国际摄影大展' }));
    expect(viewer.getByRole('img')).toHaveAttribute('src', '/images/activities/pingyao-tieniu-sunset.webp');
    expect(viewer.getByRole('img')).toHaveAttribute('width', '2200');
    fireEvent.keyDown(viewer.getByRole('button', { name: '关闭大图' }), { key: 'ArrowRight' });
    expect(viewer.getByRole('img')).toHaveAttribute('src', '/images/activities/pingyao-nanbaoshan-blue.webp');
    fireEvent.click(viewer.getByRole('button', { name: '关闭大图' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('keeps a path back to the impact overview', async () => {
    renderImpactAwards();

    expect(await screen.findByRole('link', { name: '返回影响与记录' })).toHaveAttribute('href', '/impact#public-records');
    expect(screen.getByRole('link', { name: '获奖与荣誉' })).toHaveAttribute('aria-current', 'location');
  });
});
