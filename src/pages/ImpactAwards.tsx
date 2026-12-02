import OptimizedImage from "@/components/OptimizedImage";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import EditorialHero from "@/components/ui/EditorialHero";
import { ImpactSectionNav } from "@/components/impact/ImpactSectionNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { pickLocalized } from "@/lib/brand";
import { localImpactRepository } from "@/services/impact/publicRepository";
import "@/styles/impact-editorial.css";

import ActivityDocumentLink from '@/components/ActivityDocumentLink';
import ActivityGallery from '@/components/ActivityGallery';
import { exhibitionActivities, johnLockeAward, johnLockeAwardNotes, johnLockeAwardPhotos } from '@/content/recentActivities';

const recentRecords = [
  ...exhibitionActivities.map((activity) => ({ ...activity, kind: 'exhibition' as const })),
  { ...johnLockeAward, photos: johnLockeAwardPhotos, kind: 'competition' as const },
].sort((a, b) => b.startDate.localeCompare(a.startDate));

const keepArchiveSelection = () => {};

export default function ImpactAwards() {
  const { lang, t } = useLanguage();
  const records = useQuery({
    queryKey: ["impact", "public"],
    queryFn: () => localImpactRepository.getPublicSnapshot(),
  });
  return (
    <div
      className="about-v2-page programs-editorial impact-editorial impact-awards-page pt-20"
      lang={lang}
    >
      <EditorialHero
        variant="split"
        kicker={t(
          "研究、获奖与公共表达",
          "Research, awards, and public expression",
        )}
        title={t("获奖与荣誉", "Awards & Honours")}
        lead={t(
          "这里记录竞赛获奖、研究发表、论坛交流与展览，也保留每一项成果的照片、海报和原始资料。",
          "This archive brings together competition awards, research publications, forum participation, and exhibitions, with photographs, posters, and source material for each outcome.",
        )}
        image={{
          src: "/archive/elements/photos/academic-forum/s16-ctb-forum-team-booth.jpg",
          alt: t(
            "CTB 展位前的项目团队",
            "The project team at their CTB exhibition booth",
          ),
          width: 835,
          height: 557,
          caption: t(
            "CTB · 项目团队与展位",
            "CTB · Project team and exhibition booth",
          ),
        }}
      />
      <ImpactSectionNav
        activeId="public-records"
        onSelect={keepArchiveSelection}
        archive
      />
        <section aria-labelledby="impact-exhibitions-title" className="bg-card/35 py-16 md:py-24">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="impact-exhibitions-title" className="scroll-mt-28 font-serif text-3xl text-[#ea6a2a] md:text-4xl">
              {t('近期荣誉与参展记录', 'Recent Honours and Exhibitions')}
            </h2>
            <div className="mt-9 space-y-9 md:space-y-14">
              {recentRecords.map((activity) => (
                <article key={activity.id} id={activity.id} className="grid scroll-mt-28 gap-6 border-t border-border pt-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-center lg:gap-16 lg:pt-10">
                  <div className="lg:col-start-2 lg:row-start-1">
                    <p className="mb-2 text-sm text-primary">
                      {activity.kind === 'competition' ? t('竞赛荣誉', 'Competition honour') : t('参展记录', 'Exhibition record')}
                    </p>
                    <h3 className="text-balance font-serif text-3xl leading-tight text-foreground md:text-4xl">
                      {pickLocalized(activity.title, lang)}
                    </h3>
                    <div className="mt-4 max-w-3xl space-y-3 text-base leading-8 text-muted-foreground">
                      {pickLocalized(activity.summary, lang).split('\n\n').map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                    {activity.document && <ActivityDocumentLink document={activity.document} />}
                    {activity.kind === 'competition' && (
                      <div className="mt-5 space-y-3 border-t border-border pt-4 text-sm leading-7 text-muted-foreground">
                        {johnLockeAwardNotes.map((note) => (
                          <p key={note.zh}>{pickLocalized(note, lang)}</p>
                        ))}
                        <a href="https://www.johnlockeinstitute.com/prize-winners" className="inline-block font-semibold text-primary underline underline-offset-4">
                          {t('主办方竞赛结果', 'Official competition results')}
                        </a>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 lg:col-start-1 lg:row-start-1">
                    <ActivityGallery
                      photos={activity.photos}
                      label={pickLocalized(activity.title, lang)}
                      openingPairCaption={activity.openingPairCaption}
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      {records.isPending && (
        <div className="about-v2-shell impact-data-status" role="status">
          {t("正在读取成果记录…", "Loading achievements…")}
        </div>
      )}
      {records.isError && (
        <div className="about-v2-shell impact-data-status" role="alert">
          <h2>
            {t(
              "暂时无法读取成果记录",
              "Achievements are temporarily unavailable",
            )}
          </h2>
          <button
            className="impact-text-link"
            type="button"
            onClick={() => void records.refetch()}
          >
            {t("重新读取", "Try again")}
          </button>
        </div>
      )}
      <p className="about-v2-shell impact-meta">
        {t('Agan 是阿柑少年的曾用英文名。2024 年的研究与对外交流资料沿用当时的署名。', 'Agan is the former English name of R-Gan Junior. The research and public records from 2024 retain the name used at the time.')}
      </p>
      {records.data?.evidence.map((item) => (
        <section
          key={item.id}
          id={item.id}
          className="about-v2-section impact-section impact-archive-section"
          aria-labelledby={`${item.id}-title`}
        >
          <div className="about-v2-shell impact-archive-row">
            <div className="impact-archive-photos">
              <a href={item.image} target="_blank" rel="noreferrer" aria-label={t('查看完整图片：', 'View full image: ') + pickLocalized(item.imageAlt, lang)}>
              <OptimizedImage
                src={item.image}
                alt={pickLocalized(item.imageAlt, lang)}
                width={1280}
                height={853}
                loading="lazy"
              />
              </a>
              {item.secondaryImage && item.secondaryImageAlt && (
                <a href={item.secondaryImage} target="_blank" rel="noreferrer" aria-label={t('查看完整图片：', 'View full image: ') + pickLocalized(item.secondaryImageAlt, lang)}>
                <OptimizedImage
                  src={item.secondaryImage}
                  alt={pickLocalized(item.secondaryImageAlt, lang)}
                  width={529}
                  height={707}
                  loading="lazy"
                />
                </a>
              )}
            </div>
            <div className="impact-archive-copy">
              <p className="impact-meta">
                {item.date} · {pickLocalized(item.categoryLabel, lang)}
              </p>
              <h2 id={`${item.id}-title`}>{pickLocalized(item.title, lang)}</h2>
              <p>{pickLocalized(item.summary, lang)}</p>
              <ul aria-label={t("成果事实", "Documented facts")}>
                {item.facts.map((fact) => (
                  <li key={fact.zh}>{pickLocalized(fact, lang)}</li>
                ))}
              </ul>
              <p className="impact-meta">
                {t("资料来源：", "Source: ")}
                {item.sourceHref ? (
                  <a className="underline underline-offset-4" href={item.sourceHref} target="_blank" rel="noreferrer">
                    {pickLocalized(item.sourceLabel, lang)}
                  </a>
                ) : pickLocalized(item.sourceLabel, lang)}
              </p>
              {item.resources && <ul aria-label={t('相关资料', 'Related resources')}>
                {item.resources.map(resource => <li key={resource.href}>
                  <a className="underline underline-offset-4" href={resource.href} target="_blank" rel="noreferrer">{pickLocalized(resource.label, lang)}</a>
                </li>)}
              </ul>}
            </div>
          </div>
        </section>
      ))}
      {records.data && records.data.evidence.length === 0 && (
        <p className="about-v2-shell impact-data-status">
          {t("尚无可公开的成果记录", "No public achievements yet")}
        </p>
      )}
      <div className="about-v2-shell impact-recording-principles">
        <Link to="/impact#public-records" className="impact-text-link">
          {t("返回影响与记录", "Back to Impact & Records")}
        </Link>
      </div>
    </div>
  );
}
