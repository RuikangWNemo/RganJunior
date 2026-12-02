import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { type ActionProgramId } from '@/content/actionPrograms';
import { getProgramCatalog, localizedField, resolveProgramPhotos, sessionPath, type ProgramSession } from '@/services/programs';

export function isPastSession(session: ProgramSession, today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())) {
  return session.phase === 'past' || Boolean(session.ends_on && session.ends_on < today);
}

export function useProgramCatalog(admin = false) {
  return useQuery({ queryKey: ['program-catalog', admin ? 'admin' : 'public'], queryFn: () => getProgramCatalog(admin), staleTime: 30_000, retry: 1 });
}

export function SessionPhotos({ session, coverOnly = false }: { session: ProgramSession; coverOnly?: boolean }) {
  const { lang, t } = useLanguage();
  const photos = coverOnly ? session.photos.slice(0, 1) : session.photos;
  const resolved = useQuery({ queryKey: ['program-photos', photos.map(p => p.src).join('|')], queryFn: () => resolveProgramPhotos(photos), staleTime: 2 * 60_000, refetchInterval: 2 * 60_000, enabled: photos.length > 0 });
  if (!photos.length) return null;
  if (resolved.isError) return <p className="text-sm">{t('照片暂时无法显示', 'Photos are temporarily unavailable')}</p>;
  return <div className={coverOnly ? '' : 'grid gap-4 sm:grid-cols-2'}>{photos.map(photo => {
    const url = photo.src.startsWith('/') ? photo.src : resolved.data?.[photo.src];
    return url ? <img key={photo.src} src={url} alt={localizedField(photo.alt_zh, photo.alt_en, lang)} loading="lazy" className={coverOnly ? 'aspect-[3/2] w-full rounded-xl object-cover' : 'h-auto w-full rounded-xl'} /> : <div key={photo.src} className="aspect-[3/2] rounded-xl bg-secondary" aria-label={t('照片加载中', 'Loading photo')} />;
  })}</div>;
}

export function SessionShare({ session }: { session: ProgramSession }) {
  const { t } = useLanguage();
  const [notice, setNotice] = useState('');
  const [manualUrl, setManualUrl] = useState('');
  async function copy() {
    const url = `${window.location.origin}${sessionPath(session)}`;
    try { await navigator.clipboard.writeText(url); setNotice(t('链接已复制', 'Link copied')); setManualUrl(''); }
    catch { setManualUrl(url); setNotice(t('请选中下方链接复制', 'Select the link below to copy it')); }
  }
  return <div><button type="button" onClick={() => void copy()} className="min-h-11 underline underline-offset-4">{t('复制转发链接', 'Copy share link')}</button>
    {notice && <p role="status" className="text-sm">{notice}</p>}
    {manualUrl && <input aria-label={t('转发链接', 'Share link')} readOnly value={manualUrl} onFocus={e => e.target.select()} className="w-full border p-2 text-sm" />}
  </div>;
}

export function SessionLinks({ session }: { session: ProgramSession }) {
  const { lang, t } = useLanguage();
  return <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label={t('招募、回顾与参考资料', 'Recruitment, reviews, and resources')}>
    {session.links.filter(link => link.kind !== 'registration' || (!isPastSession(session) && session.registration_state === 'open')).map(link => <li key={`${link.kind}:${link.href}`}>
      <a href={link.href} target={link.href.startsWith('https:') ? '_blank' : undefined} rel="noreferrer" className="inline-block py-2 underline underline-offset-4">{localizedField(link.label_zh, link.label_en, lang)}</a>
    </li>)}
  </ul>;
}

export function SessionCard({ session }: { session: ProgramSession }) {
  const { lang, t } = useLanguage();
  const title = localizedField(session.title_zh, session.title_en, lang);
  const date = localizedField(session.date_label_zh, session.date_label_en, lang) || [session.starts_on, session.ends_on].filter(Boolean).join(' – ');
  const location = localizedField(session.location_zh, session.location_en, lang);
  const past = isPastSession(session);
  const status = past ? t('活动回顾', 'Past session') : session.registration_state === 'open'
    ? t('正在招募', 'Registration open') : session.registration_state === 'closed'
      ? t('报名已关闭', 'Registration closed') : t('即将开展', 'Coming up');

  return (
    <article className="min-w-0 border-b border-border last:border-b-0">
      <Link to={sessionPath(session)} aria-label={t(`查看活动：${title}`, `View session: ${title}`)}
        className="group grid min-h-16 grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 rounded-md px-3 py-4 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[12rem_minmax(0,1fr)_auto] sm:items-center sm:gap-5 sm:px-4">
        <p className="col-span-2 text-xs leading-5 text-muted-foreground tabular-nums sm:col-span-1 sm:text-sm">{date || t('日期待公布', 'Date to be announced')}</p>
        <div className="min-w-0">
          <h4 className="text-pretty text-base font-medium leading-6 text-primary">{title}</h4>
          {location && <p className="mt-1 text-xs leading-5 text-muted-foreground">{location}</p>}
        </div>
        <span className="flex items-center justify-end gap-3 text-xs text-primary/75">
          {status}<span aria-hidden="true">→</span>
        </span>
      </Link>
    </article>
  );
}

export default function ProgramSessions({ programId }: { programId: ActionProgramId }) {
  const { lang, t } = useLanguage();
  const catalog = useProgramCatalog();
  const [category, setCategory] = useState('all');
  const products = catalog.data?.products.filter(p => p.program_id === programId) ?? [];
  const productIds = new Set(products.map(p => p.id));
  const allSessions = (catalog.data?.sessions ?? []).filter(s => productIds.has(s.product_id));
  const populatedProducts = products.filter(p => allSessions.some(s => s.product_id === p.id));
  // A refreshed catalog may remove the selected theme; fall back to all records.
  const selectedCategory = populatedProducts.some(p => p.id === category) ? category : 'all';
  const sessions = allSessions.filter(s => selectedCategory === 'all' || selectedCategory === s.product_id);

  const hasBothPhases = sessions.some(s => isPastSession(s)) && sessions.some(s => !isPastSession(s));

  if (catalog.isPending) return null;
  if (catalog.isError) return (
    <div role="alert" className="mx-auto my-6 flex max-w-4xl flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
      <p>{t('营期资料暂时无法读取。', 'Session information is temporarily unavailable.')}</p>
      <button type="button" className="min-h-11 text-primary underline underline-offset-4" onClick={() => void catalog.refetch()}>{t('重试', 'Retry')}</button>
    </div>
  );
  if (!allSessions.length) return null;

  return (
    <section className="program-sessions mx-auto my-6 max-w-4xl border-t border-border pt-4 sm:my-8" aria-label={t('营期与活动', 'Sessions and activities')}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-3 sm:px-4">
        <h2 className="text-balance text-lg font-medium text-primary">{t('营期与活动', 'Sessions and activities')}</h2>
        {populatedProducts.length > 1 && (
          <div role="group" aria-label={t('主题与产品分类', 'Themes and products')} className="flex flex-wrap gap-x-4">
            {[{ id: 'all', name_zh: '全部主题', name_en: 'All themes' }, ...populatedProducts].map(p => (
              <button key={p.id} type="button" onClick={() => setCategory(p.id)} aria-pressed={selectedCategory === p.id}
                className="min-h-11 border-b border-transparent text-sm text-muted-foreground hover:text-primary aria-pressed:border-primary aria-pressed:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {localizedField(p.name_zh, p.name_en, lang)}
              </button>
            ))}
          </div>
        )}
      </div>
      {(['upcoming', 'past'] as const).map(phase => {
        const group = sessions.filter(s => isPastSession(s) === (phase === 'past')).sort((a, b) => phase === 'upcoming' ? (a.starts_on ?? '9999').localeCompare(b.starts_on ?? '9999') : (b.starts_on ?? '').localeCompare(a.starts_on ?? ''));
        if (!group.length) return null;
        return (
          <div key={phase} className="mt-2">
            {hasBothPhases && <h3 className="px-3 pb-1 text-xs text-muted-foreground sm:px-4">{phase === 'upcoming' ? t('即将开展', 'Upcoming sessions') : t('以往活动', 'Past sessions')}</h3>}
            <div>{group.map(session => <SessionCard key={session.id} session={session} />)}</div>
          </div>
        );
      })}
    </section>
  );
}
