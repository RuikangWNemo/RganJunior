import { useRef, useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import ActivityDocumentLink from '@/components/ActivityDocumentLink';
import ActivityReveal from './ActivityReveal';
import HomeReveal from './HomeReveal';
import ActivityGallery from '@/components/ActivityGallery';
import { recentActivities } from '@/content/recentActivities';
import { useLanguage } from '@/contexts/LanguageContext';
import { pickLocalized } from '@/lib/brand';

export default function HomeFieldScene() {
  const { lang, t } = useLanguage();

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const mobile = useIsMobile();
  const cards = useRef<Record<string, HTMLElement | null>>({});

  function toggle(id: string) {
    const card = cards.current[id];
    const closing = expanded[id];
    if (closing && card && card.getBoundingClientRect().top < 88) {
      window.scrollTo({ top: window.scrollY + card.getBoundingClientRect().top - 88,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
    setExpanded(value => ({ ...value, [id]: !value[id] }));
  }

  return (
    <section id="home-field-scene" aria-labelledby="recent-activities-title" className="home-editorial-section home-activities bg-background py-14 sm:py-20">
      <div className="home-editorial-shell">
        <HomeReveal>
        <h2 id="recent-activities-title" className="font-serif text-4xl text-[#ea6a2a] sm:text-[3.375rem]">
          {t('近期活动', 'Recent Activities')}
        </h2>
        <p className="mt-4 text-lg leading-8 text-foreground/75">
          {t('看看阿柑少年社群最近在做什么。', 'See what the R-Gan Junior community has been doing lately.')}
        </p>
        </HomeReveal>
        <div className="mt-10 space-y-10 md:space-y-14">
          {recentActivities.map((activity) => (
            <HomeReveal key={activity.id}>
            <article ref={node => { cards.current[activity.id] = node; }} data-expanded={Boolean(expanded[activity.id])} className="home-activity-card grid gap-6 border-t border-primary/20 pt-7 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] lg:items-center lg:gap-12 lg:pt-10">
              <div className="home-activity-story">
                <h3 className="font-serif text-2xl leading-tight text-[#ea6a2a] sm:text-3xl">
                  {pickLocalized(activity.title, lang)}
                </h3>
                <ActivityReveal id={`activity-copy-${activity.id}`} collapsed={!expanded[activity.id]} collapsedHeight={mobile ? 118 : 80} className="home-activity-copy mt-4">
                  <div className="max-w-3xl space-y-3 text-base leading-8 text-foreground/75">
                    {pickLocalized(activity.summary, lang).split('\n\n').map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </ActivityReveal>
                <button type="button" className="home-activity-details-toggle"
                  aria-expanded={Boolean(expanded[activity.id])}
                  aria-controls={`activity-copy-${activity.id} activity-links-${activity.id}`}
                  onClick={() => toggle(activity.id)}>
                  {expanded[activity.id] ? t('收起', 'Show less') : t('展开阅读', 'Read more')}
                  <ChevronDown size={14} aria-hidden="true" />
                </button>
                <div id={`activity-links-${activity.id}`} className="home-activity-links mt-3 flex flex-wrap gap-x-5">
                  <Link
                    to={activity.href}
                    aria-label={t(
                      pickLocalized(activity.title, 'zh') + '：' + activity.linkLabel.zh,
                      pickLocalized(activity.title, 'en') + ': ' + activity.linkLabel.en,
                    )}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:underline"
                  >
                    {pickLocalized(activity.linkLabel, lang)}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  {activity.document && <ActivityDocumentLink document={activity.document} />}
                </div>
              </div>
              <ActivityReveal id={`activity-gallery-${activity.id}`} collapsed={mobile && !expanded[activity.id]} collapsedHeight={206} className="home-activity-gallery min-w-0">
                <ActivityGallery
                  layout="filmstrip"
                  photos={activity.photos}
                  label={pickLocalized(activity.title, lang)}
                  openingPairCaption={activity.openingPairCaption}
                />
              </ActivityReveal>
              <button type="button" className="home-activity-toggle"
                aria-expanded={Boolean(expanded[activity.id])}
                aria-controls={`activity-copy-${activity.id} activity-gallery-${activity.id}`}
                onClick={() => toggle(activity.id)}>
                {expanded[activity.id] ? t('收起', 'Show less') : t('展开阅读', 'Show more')}
                <ChevronDown size={16} aria-hidden="true" />
              </button>
            </article>
            </HomeReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
