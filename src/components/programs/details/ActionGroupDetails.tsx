import CoCreationDirections from '@/components/programs/CoCreationDirections';
import ActivityGallery from '@/components/ActivityGallery';
import { actionGroupRhythm } from '@/content/programDetails';
import { teaForTeachersActivity } from '@/content/recentActivities';
import { useLanguage } from '@/contexts/LanguageContext';
import { pickLocalized } from '@/lib/brand';

export default function ActionGroupDetails() {
  const { lang, t } = useLanguage();

  return (
    <div>
      <CoCreationDirections />
      <section id="tea-life" aria-labelledby="tea-life-title" className="scroll-mt-28 border-b border-border py-16 md:py-24">
        <h2 id="tea-life-title" className="font-serif text-3xl leading-tight text-[#ea6a2a] sm:text-4xl">
          {t('阿柑少年茶生活计划', 'R-Gan Junior Tea Life Initiative')}
        </h2>
        <p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">
          {t(
            '从一碗茶开始，在家里练习陪伴和倾听，在学校和社区学习关怀他人。',
            'A bowl of tea is a place to start: make time to listen at home, and practise caring for others at school and in the community.',
          )}
        </p>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <article className="border-t border-primary/20 pt-7 md:col-span-2">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] lg:items-center lg:gap-12">
              <div>
                <p className="text-sm font-medium text-primary">{t('成都天立国高已开展试点', 'Pilot held at Chengdu Tianli')}</p>
                <h3 className="mt-2 font-serif text-2xl text-[#ea6a2a]">
                  {t('教师公益茶会（Tea for Teachers）', 'Tea for Teachers')}
                </h3>
                <p className="mt-4 text-base leading-8 text-muted-foreground">
                  {pickLocalized(teaForTeachersActivity.summary, lang)}
                </p>
                <p className="mt-3 text-base leading-8 text-muted-foreground">
                  {t('目前计划每月在成都天立国高举办两期公益茶会。', 'The plan is to hold two tea gatherings a month at Chengdu Tianli.')}
                </p>
              </div>
              <div className="min-w-0"><ActivityGallery layout="filmstrip" photos={teaForTeachersActivity.photos} label={t('教师公益茶会', 'Tea for Teachers')} /></div>
            </div>
            <p className="mt-6 border-t border-primary/15 pt-4 text-sm leading-7 text-foreground/75">
              {t(
                '教师公益茶会已获得麦昆塔社区的四川一山幸会文化传播有限公司支持，双方将把茶会作为公益活动联合推广。',
                'Sichuan Yishan Xinghui Culture Communication Co., Ltd., part of Mykunda Community, supports Tea for Teachers. The company and R-Gan Junior will promote the gatherings together as a public service initiative.',
              )}
            </p>
          </article>
          <article className="border-t border-border pt-5">
            <p className="text-sm font-medium text-primary">{t('筹备中', 'In preparation')}</p>
            <h3 className="mt-2 font-serif text-2xl text-foreground">
              {t('家庭百日茶生活（Tea for Families）', 'Tea for Families')}
            </h3>
            <p className="mt-3 text-base leading-8 text-muted-foreground">
              {t(
                '在一百天里，家人可以选个适合自己的时段，轮流煮茶、倒茶，一起安静地喝一会儿，也听听彼此想说的话。青少年可以从主动为家人备一碗茶开始，把关心家人变成日常习惯。',
                'Over one hundred days, families can choose a time that works for them, take turns making and pouring tea, and sit quietly together or listen to what each person wants to share. For young people, making a bowl of tea for someone at home is a small way to make caring for family a daily habit.',
              )}
            </p>
            <p className="mt-3 text-base leading-8 text-muted-foreground">
              {t(
                '家庭可以按自己的节奏参与，无须购买生态产品。想和其他家庭交流，或尝试一起做饭、农耕和煮茶，也可以自主选择参加开放共益茶会或生活共创营。',
                'Families can take part at their own pace without buying any ecological products. Those who want to meet other families or try cooking, farming, and making tea together can also choose to join Tea Together or the Life Co-creation Camp.',
              )}
            </p>
          </article>
          <article className="border-t border-border pt-5">
            <p className="text-sm font-medium text-primary">{t('拟按需开展', 'Planned as needed')}</p>
            <h3 className="mt-2 font-serif text-2xl text-foreground">
              {t('开放共益茶会（Tea Together）', 'Tea Together')}
            </h3>
            <p className="mt-3 text-base leading-8 text-muted-foreground">
              {t(
                '开放共益茶会是认识阿柑少年茶生活计划的入口，将按学校或社区的需要组织。老师、家长、对茶生活感兴趣的家庭和社区伙伴可以同桌喝茶、交流。学校也可以借这个机会，向在校家庭和有意了解学校的家庭介绍自己的教育理念。',
                'Tea Together is an introduction to the R-Gan Junior Tea Life Initiative, with gatherings organised when a school or community has a need. Teachers, parents, interested families, and community partners can share tea and conversation. Schools can also use the gathering to share their educational approach with current and prospective families.',
              )}
            </p>
            <p className="mt-3 text-base leading-8 text-muted-foreground">
              {t(
                '有兴趣的家庭可自行决定是否继续参加家庭百日茶生活或生活共创营。教师公益茶会仍保留为教师专属的活动。',
                'Interested families can decide for themselves whether to continue with Tea for Families or the Life Co-creation Camp. Tea for Teachers remains a separate gathering for teachers.',
              )}
            </p>
          </article>
        </div>
      </section>
      <section aria-labelledby="action-rhythm-title" className="py-16 md:py-24">
        <div className="max-w-3xl">
          <h2 id="action-rhythm-title" className="font-serif text-3xl leading-tight text-foreground sm:text-4xl">
            {t('三个月，把相遇带回日常', 'Three months of bringing connection into daily life')}
          </h2>
          <p className="mt-5 text-base leading-8 text-muted-foreground">
            {t(
              '营后，伙伴可以用三个月把营地里的相遇延续到日常。大家定期交流、尝试各自的小行动，再分享做过的事和遇到的问题。',
              'After camp, participants can spend three months keeping those connections alive. They meet regularly, try small actions of their own, and share what they did and what they learned.',
            )}
          </p>
        </div>

        <ol className="mt-12 border-t border-border">
          {actionGroupRhythm.map((phase) => (
            <li
              key={phase.period.zh}
              className="grid gap-3 border-b border-border py-8 sm:grid-cols-[9rem_minmax(0,0.65fr)_minmax(0,1.35fr)] sm:gap-8"
            >
              <p className="text-sm font-medium text-primary">{pickLocalized(phase.period, lang)}</p>
              <h3 className="font-serif text-2xl text-foreground">{pickLocalized(phase.title, lang)}</h3>
              <p className="text-sm leading-8 text-muted-foreground">{pickLocalized(phase.body, lang)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="action-practice-title" className="border-t border-border py-16 md:py-24">
        <h2 id="action-practice-title" className="font-serif text-3xl leading-tight text-foreground sm:text-4xl">
          {t('行动如何发生', 'How the work happens')}
        </h2>
        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-14">
          <article>
            <h3 className="font-serif text-2xl text-foreground">{t('持续共学', 'Sustained shared learning')}</h3>
            <p className="mt-4 text-sm leading-8 text-muted-foreground sm:text-base">
              {t(
                '线上茶会、读书会、共学和主题分享提供稳定的交流空间。讨论从伙伴真实经历出发，不追求统一答案。',
                "Online tea gatherings, reading circles, shared learning, and themed discussions provide regular opportunities to talk. Discussions start with participants’ real experiences, without seeking one answer for everyone.",
              )}
            </p>
          </article>
          <article>
            <h3 className="font-serif text-2xl text-foreground">{t('生活实践', 'Practice in daily life')}</h3>
            <p className="mt-4 text-sm leading-8 text-muted-foreground sm:text-base">
              {t(
                '七日挑战、低碳生活行动和家庭实践把讨论带回日常。阶段分享帮助伙伴整理经验，并找到下一次线下共创的问题。',
                "Seven-day challenges, low-carbon activities, and activities with family put discussions into practice in everyday life. At each stage, participants share and reflect on their experiences, identifying questions for the next in-person co-creation activity.",
              )}
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
