import ActivityGallery from '@/components/ActivityGallery';
import { recentActivities } from '@/content/recentActivities';
import { lifeCoCreationPractices, lifeCoCreationRhythm } from '@/content/programDetails';
import { useLanguage } from '@/contexts/LanguageContext';
import { pickLocalized } from '@/lib/brand';

export default function LifeCoCreationCampDetails() {
  const { lang, t } = useLanguage();

  const summerCamp = recentActivities.find(activity => activity.id === 'summer-co-creation-camp');

  return (
    <div>
      {summerCamp && <section id={summerCamp.id} aria-labelledby="summer-camp-title" className="scroll-mt-28 border-b border-primary/20 py-12 md:py-16">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] lg:items-center lg:gap-12">
          <div>
            <p className="text-sm text-primary">{t('2026 夏日共创', 'Summer 2026')}</p>
            <h2 id="summer-camp-title" className="mt-2 font-serif text-2xl leading-tight text-[#ea6a2a] sm:text-3xl">{pickLocalized(summerCamp.title, lang)}</h2>
            <p className="mt-4 text-base leading-8 text-foreground/75">{pickLocalized(summerCamp.summary, lang)}</p>
          </div>
          <div className="min-w-0"><ActivityGallery layout="filmstrip" photos={summerCamp.photos} label={pickLocalized(summerCamp.title, lang)} /></div>
        </div>
      </section>}
      <section aria-labelledby="co-creation-practices-title" className="program-detail-section">
        <div className="program-detail-intro">
          <p>{t('共同生活，是共创真正开始的地方', 'Shared life is where co-creation begins')}</p>
          <h2 id="co-creation-practices-title" className="text-balance">
            {t('五天里，我们一起承担', 'Five days of shared responsibility')}
          </h2>
          <p className="text-pretty">
            {t(
              '连续相处让关系不只停留在一次活动。伙伴要一起面对节奏、分工、意见和冲突，也在真实生活里练习信任、表达与回应。',
              "Spending several days together allows relationships to develop beyond a single activity. Participants work through daily routines, shared responsibilities, differences of opinion, and conflicts, while learning to trust, express their needs, and respond to one another.",
            )}
          </p>
        </div>

        <div className="program-detail-practice-grid program-detail-practice-grid--four">
          {lifeCoCreationPractices.map((practice, index) => (
            <article key={practice.title.zh}>
              <span aria-hidden="true">0{index + 1}</span>
              <h3 className="text-balance">{pickLocalized(practice.title, lang)}</h3>
              <p className="text-pretty">{pickLocalized(practice.body, lang)}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="co-creation-rhythm-title" className="program-detail-section">
        <div className="program-detail-section-heading">
          <p>{t('5 天 4 夜', '5 days, 4 nights')}</p>
          <h2 id="co-creation-rhythm-title" className="text-balance">
            {t('从相遇，到真正的共同', 'From meeting to genuine community')}
          </h2>
        </div>

        <ol className="program-detail-rhythm">
          {lifeCoCreationRhythm.map((phase) => (
            <li key={phase.period.zh}>
              <p>{pickLocalized(phase.period, lang)}</p>
              <h3 className="text-balance">{pickLocalized(phase.title, lang)}</h3>
              <p className="text-pretty">{pickLocalized(phase.body, lang)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="co-creation-care-title" className="program-detail-section program-detail-care">
        <div>
          <p>{t('安全、照护与继续', 'Safety, care, and what follows')}</p>
          <h2 id="co-creation-care-title" className="text-balance">
            {t('让每个人放心地进入共同生活', "Helping everyone feel safe and supported as they live together")}
          </h2>
        </div>
        <p className="text-pretty">
          {t(
            '每期会根据场域与路线制定人员照护、住宿管理、医疗支持、保险和紧急联系方案，并完整公布费用与家庭参与方式。营地结束后，伙伴可以选择加入日常行动计划或下一次共创，不需要完成固定路径。',
            "Each camp develops plans for staffing and participant care, accommodation management, medical support, insurance, and emergency contacts based on the location and route. Fees and family participation arrangements are published in full. After camp, participants can join the Everyday Action Plan or another co-creation activity without having to follow a fixed pathway.",
          )}
        </p>
      </section>
    </div>
  );
}
