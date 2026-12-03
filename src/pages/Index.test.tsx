import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import Index from './Index';

vi.mock('@/components/home/HomeHeroFlow', () => ({ default: () => null }));
vi.mock('@/components/home/HeroMascotStage', () => ({ default: () => <div data-testid="hero-mascot" /> }));
vi.mock('@/components/ui/BlobCursor', () => ({ default: () => null }));

function renderIndex() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <LanguageProvider>
        <Index />
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('homepage editorial refresh', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem('rgan-lang', 'zh');
  });

  it('presents the approved homepage story in order', () => {
    const { container } = renderIndex();

    expect(screen.getByRole('heading', { level: 1, name: '阿柑少年' })).toBeInTheDocument();
    expect(container.querySelector('.home-hero-section')).toHaveClass('min-h-svh');
    expect(container.querySelector('.home-hero-grid')).toHaveClass('min-h-svh');
    expect(container.querySelector('.home-hero-bottom-fade')).not.toBeInTheDocument();
    const heroSubtitle = container.querySelector('.home-hero-subtitle');
    expect(heroSubtitle).toHaveTextContent('回归自然、生活与真实世界，长出内在的力量');
    expect(heroSubtitle).toHaveClass('home-hero-subtitle--zh');
    expect(heroSubtitle?.querySelectorAll('.home-hero-subtitle__line')).toHaveLength(2);
    expect(heroSubtitle?.querySelectorAll('.home-hero-subtitle__line')[0]).toHaveTextContent(
      '回归自然、生活与真实世界，',
    );
    expect(heroSubtitle?.querySelectorAll('.home-hero-subtitle__line')[1]).toHaveTextContent('长出内在的力量');
    expect(screen.getByRole('heading', { level: 2, name: '近期活动' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /放大照片/ })).toHaveLength(26);
    expect(screen.getByRole('heading', { level: 2, name: '我们相信什么' })).toBeInTheDocument();
    expect(screen.queryByText('身体力行')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: '我们的项目' })).toBeInTheDocument();
    expect(screen.queryByText('阿柑少年可以如何参与')).not.toBeInTheDocument();
    const founderHeading = screen.getByRole('heading', {
      level: 2,
      name: '一个少年的成长，慢慢长成一群人的行动',
    });
    expect(founderHeading).toBeInTheDocument();
    expect(founderHeading.querySelectorAll('.home-founder-story__title-line')).toHaveLength(2);
    const communityHeading = screen.getByRole('heading', { level: 2, name: '与阿柑少年、守护团和合作伙伴一起同行。' });
    const communityLead = screen.getByText('种下一段长期同行的关系，一起走进真实世界。');
    expect(communityHeading).toHaveClass('seed-community__title');
    expect(communityLead).toHaveClass('seed-community__lead');
    expect(communityHeading.parentElement).toHaveClass('seed-community__headline-stack');
    expect(communityHeading.parentElement).toContainElement(communityLead);
    expect(container.querySelector('#seed-community .home-editorial-shell')).toBeInTheDocument();
    expect(container.querySelectorAll('.seed-community__role')).toHaveLength(3);
    expect(screen.getByText('进入加入入口')).toHaveClass('seed-community__entry-label');

    const fieldScene = container.querySelector('#home-field-scene');
    const beliefs = container.querySelector('#home-beliefs');
    const programs = container.querySelector('#home-programs');
    expect(fieldScene?.compareDocumentPosition(beliefs as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(beliefs?.compareDocumentPosition(programs as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('links every homepage action to an existing route', () => {
    renderIndex();

    expect(screen.getByRole('link', { name: '了解项目' })).toHaveAttribute('href', '/programs');
    expect(screen.getByRole('link', { name: '查看我们的项目' })).toHaveAttribute('href', '/programs');
    expect(screen.getByRole('link', { name: '生活体验营：查看项目详情' })).toHaveAttribute('href', '/programs/life-experience-camp');

    fireEvent.click(screen.getByRole('button', { name: '查看生活共创营' }));
    expect(screen.getByRole('link', { name: '生活共创营：查看项目详情' })).toHaveAttribute('href', '/programs/life-co-creation-camp');

    fireEvent.click(screen.getByRole('button', { name: '查看日常行动计划' }));
    expect(screen.getByRole('link', { name: '日常行动计划：查看项目详情' })).toHaveAttribute('href', '/programs/action-group');

    fireEvent.click(screen.getByRole('button', { name: '查看青少年研究计划' }));
    expect(screen.getByRole('link', { name: '青少年研究计划：查看项目详情' })).toHaveAttribute('href', '/programs/public-projects');
    expect(screen.getByRole('link', { name: '阅读 Nate 的发起人故事' })).toHaveAttribute('href', '/story');
    expect(screen.getByRole('link', { name: '进入加入入口' })).toHaveAttribute('href', '/join');
  });

  it('opens activity photos without a magnifier badge and closes the lightbox', () => {
    renderIndex();
    const photo = screen.getByRole('button', { name: '放大照片：成都天立国高教师茶会全员合照' });
    expect(photo.querySelector('svg')).toBeNull();
    fireEvent.click(photo);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '关闭大图' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps program image loading independent of the activity gallery', () => {
    renderIndex();

    const activeProgramImage = screen.getByRole('img', { name: '两位青少年在铁牛村菜园里体验劳动' });
    expect(activeProgramImage).toHaveAttribute('loading', 'lazy');
    expect(activeProgramImage).toHaveAttribute('srcset', expect.stringContaining('image-004-640.webp 640w'));
    expect(screen.queryByRole('button', { name: '上一个项目' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '下一个项目' })).not.toBeInTheDocument();
  });

  it('shows five recent activities and the John Locke certificate in chronological order', () => {
    renderIndex();

    const activities = within(screen.getByRole('region', { name: '近期活动' }));
    const cards = activities.getAllByRole('article');
    expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual([
      '成都天立国高教师公益茶会系列（Tea for Teachers）',
      '上海纽约大学展览',
      'John Locke 全球写作竞赛·公共政策组嘉许',
      '山西平遥国际摄影大展',
      '阿柑少年生活共创营',
    ]);
    expect(cards.map((card) => within(card).getAllByRole('img').length)).toEqual([7, 5, 1, 10, 3]);
    expect(within(cards[0]).getByText(/12 位老师和 1 位校长参加，共 13 人/)).toBeInTheDocument();
    expect(within(cards[0]).getAllByRole('img').map((image) => image.getAttribute('alt'))).toEqual([
      '成都天立国高教师茶会全员合照',
      '老师们围坐在茶桌旁',
      'Nate 在茶桌前带领教师茶会',
      'Nate 和老师们一起伸展身体',
      '一位老师为自己倒茶',
      '一位老师双手捧着茶碗',
      '老师们捧起茶碗品茶',
    ]);
    expect(within(cards[1]).getAllByRole('img').slice(0, 2).map((image) => image.getAttribute('src'))).toEqual([
      '/images/activities/nyu-shanghai-exhibition-preface.webp',
      '/images/activities/nyu-shanghai-exhibition-poster.webp',
    ]);
    const nyuPages = within(cards[1]).getAllByRole('listitem');
    expect(nyuPages.map((page) => within(page).getAllByRole('img').length)).toEqual([1, 1, 1, 1, 1]);
    expect(within(cards[1]).queryByText('5 张照片 · 左右滑动')).not.toBeInTheDocument();
    const johnLocke = within(cards[2]);
    expect(johnLocke.getByRole('img')).toHaveAttribute('src', '/images/activities/john-locke-2026-certificate.webp');
    expect(johnLocke.getByRole('link', { name: /查看荣誉记录与论文截图/ })).toHaveAttribute('href', '/impact/awards#john-locke-2026-commendation');
    expect(within(cards[3]).getAllByRole('img').at(-1)).toHaveAttribute('src', '/images/activities/pingyao-participant-poster.webp');
    expect(within(cards[3]).getByText(/应策展人周煜嵋老师邀请，阿柑少年 Nathaniel Shi、戴钺（豹猫）/)).toBeInTheDocument();
    expect(within(cards[3]).getByText(/阿柑宝贝叶已臻/)).toBeInTheDocument();
    expect(within(cards[3]).getByText(/^没有限定题材，孩子们用自己的眼睛/)).toBeInTheDocument();
    expect(activities.getByRole('img', { name: '生活共创营的青少年与家庭在收官时合影' })).toBeInTheDocument();
    expect(activities.getByText(/11 个孩子、10 个家庭/)).toBeInTheDocument();
    expect(activities.getByRole('link', { name: '阅读双语展文《学会扎根》（PDF）' })).toHaveAttribute(
      'href',
      '/images/activities/nate-learning-to-be-rooted.pdf',
    );
    expect(activities.getByRole('link', { name: /成都天立国高教师公益茶会/ })).toHaveAttribute(
      'href',
      '/programs/action-group#tea-life',
    );
  });

  it('opens on the tea group photo and can browse all seven images', () => {
    renderIndex();

    const gallery = within(screen.getByRole('region', { name: /成都天立国高教师公益茶会系列.*相册/ }));
    const rail = gallery.getByRole('list');
    Array.from(rail.children).forEach((slide, index) => {
      Object.defineProperty(slide, 'offsetLeft', { value: index * 400 });
    });
    Object.defineProperty(rail, 'clientWidth', { value: 400 });
    Object.defineProperty(rail, 'scrollWidth', { value: 2800 });
    fireEvent.scroll(rail);
    const scroll = vi.fn(({ left = 0 }: ScrollToOptions) => {
      rail.scrollLeft = left;
      fireEvent.scroll(rail);
    });
    Object.defineProperty(rail, 'scrollTo', { value: scroll });

    expect(gallery.queryByRole('button', { name: '下一张照片' })).not.toBeInTheDocument();
    expect(gallery.queryByText('7 张照片 · 左右滑动')).not.toBeInTheDocument();
    for (let step = 0; step < 6; step += 1) fireEvent.keyDown(rail, { key: 'ArrowRight' });
    expect(scroll).toHaveBeenLastCalledWith(expect.objectContaining({ left: 2400 }));
    expect(gallery.queryByText('7 张照片 · 左右滑动')).not.toBeInTheDocument();
    expect(rail.scrollLeft).toBe(2400);
  });

  it('keeps the English activity heading and camp data localized', () => {
    window.localStorage.setItem('rgan-lang', 'en');
    const { container } = renderIndex();

    const heroHeading = screen.getByRole('heading', { level: 1, name: 'R-Gan Junior' });
    expect(heroHeading.querySelector('svg')).toHaveAttribute('data-wordmark-language', 'en');
    expect(heroHeading.querySelector('svg')).toHaveAttribute('viewBox', '20 0 1568 306');

    const heroSubtitle = container.querySelector('.home-hero-subtitle');
    expect(heroSubtitle).toHaveClass('home-hero-subtitle--en');
    const approvedSubtitle = 'Return to nature, everyday life, and the real world. Build inner strength.';
    expect(heroSubtitle).toHaveTextContent(approvedSubtitle);
    expect(heroSubtitle).toHaveAttribute('aria-label', approvedSubtitle);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Recent Activities' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'What we believe' })).toBeInTheDocument();
    expect(screen.queryByText('Learning by living')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Our programs' })).toBeInTheDocument();
    expect(screen.queryByText('How to take part in R-Gan Junior')).not.toBeInTheDocument();
    const founderHeading = screen.getByRole('heading', {
      level: 2,
      name: "What began as one young person's growth has gradually become collective actions.",
    });
    expect(founderHeading.querySelectorAll('.home-founder-story__title-line')).toHaveLength(2);
    expect(screen.getByText(/eleven young people from ten families/)).toBeInTheDocument();
    expect(screen.getByText(/At the invitation of curator Zhou Yumei/)).toHaveTextContent('Nathaniel Shi and Dai Yue (Baomao)');
  });
});
