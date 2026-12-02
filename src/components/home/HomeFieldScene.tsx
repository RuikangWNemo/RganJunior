import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ActivityDocumentLink from '@/components/ActivityDocumentLink';
import ActivityGallery from '@/components/ActivityGallery';
import { recentActivities } from '@/content/recentActivities';
import { useLanguage } from '@/contexts/LanguageContext';
import { pickLocalized } from '@/lib/brand';

export default function HomeFieldScene() {
  const { lang, t } = useLanguage();

  return (
    <section id="home-field-scene" aria-labelledby="recent-activities-title" className="home-editorial-section bg-background py-14 sm:py-20">
      <div className="home-editorial-shell">
        <h2 id="recent-activities-title" className="font-serif text-4xl text-[#ea6a2a] sm:text-[3.375rem]">
          {t('近期活动', 'Recent Activities')}
        </h2>
        <p className="mt-4 text-lg leading-8 text-foreground/75">
          {t('看看阿柑少年社群最近在做什么。', 'See what the R-Gan Junior community has been doing lately.')}
        </p>
        <div className="mt-10 space-y-10 md:space-y-14">
          {recentActivities.map((activity) => (
            <article key={activity.id} className="grid gap-6 border-t border-primary/20 pt-7 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] lg:items-center lg:gap-12 lg:pt-10">
              <div>
                <h3 className="font-serif text-2xl leading-tight text-[#ea6a2a] sm:text-3xl">
                  {pickLocalized(activity.title, lang)}
                </h3>
                <div className="mt-4 max-w-3xl space-y-3 text-base leading-8 text-foreground/75">
                  {pickLocalized(activity.summary, lang).split('\n\n').map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-x-5">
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
              <ActivityGallery
                photos={activity.photos}
                label={pickLocalized(activity.title, lang)}
                openingPairCaption={activity.openingPairCaption}
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
