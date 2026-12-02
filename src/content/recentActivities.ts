import type { LocalizedText } from '@/lib/brand';

export type ActivityPhoto = {
  src: string;
  width: number;
  height: number;
  alt: LocalizedText;
  caption?: LocalizedText;
  creationNote?: LocalizedText;
  openFullSize?: boolean;
  watermarkedPreview?: boolean;
};

export type ActivityDocument = {
  href: string;
  label: LocalizedText;
};

type RecentActivity = {
  id: string;
  startDate: string;
  title: LocalizedText;
  summary: LocalizedText;
  photos: readonly ActivityPhoto[];
  openingPairCaption?: LocalizedText;
  href: string;
  linkLabel: LocalizedText;
  document?: ActivityDocument;
};

function photo(file: string, width: number, height: number, zh: string, en: string, caption?: LocalizedText): ActivityPhoto {
  return { src: `/images/activities/${file}.webp`, width, height, alt: { zh, en }, caption };
}

function newestFirst(a: RecentActivity, b: RecentActivity) {
  return b.startDate.localeCompare(a.startDate);
}

const teaForTeachersPhotos: readonly ActivityPhoto[] = [
  photo('teachers-tea-group', 1600, 898, '成都天立国高教师茶会全员合照', 'Group photo from Tea for Teachers at Chengdu Tianli'),
  photo('teachers-tea-table', 1200, 900, '老师们围坐在茶桌旁', 'Teachers gathered around the tea table'),
  photo('teachers-tea-nate', 674, 1200, 'Nate 在茶桌前带领教师茶会', 'Nate leading the teachers’ gathering at the tea table'),
  photo('teachers-tea-stretching', 1440, 808, 'Nate 和老师们一起伸展身体', 'Nate and the teachers stretching together'),
  photo('teachers-tea-pouring', 808, 1440, '一位老师为自己倒茶', 'A teacher pouring tea into a bowl'),
  photo('teachers-tea-holding-bowl', 808, 1440, '一位老师双手捧着茶碗', 'A teacher holding a tea bowl in both hands'),
  photo('teachers-tea-tasting', 808, 1440, '老师们捧起茶碗品茶', 'Teachers lifting their bowls to taste the tea'),
];

function exhibitionPanel(file: string, width: number, height: number, title: LocalizedText): ActivityPhoto {
  return { ...photo(file, width, height, title.zh, title.en, title), openFullSize: true };
}

const exhibitionLink = { zh: '查看参展记录', en: 'View exhibition record' };

const sunsetCreationNote: LocalizedText = {
  zh: '这张照片拍摄于 8 月 5 日傍晚。那天吃完晚饭后，我从铁牛村社区食堂走出来，抬头时正好看见了这一幕。四川盆地常年水汽较重，阴天和多云天气很多，真正晴朗的日子并不算常见。因此，每当阳光真正穿过云层时，天空都会显得格外漂亮。那天其实也算不上完全晴朗，天空中仍然有不少云，但云层并没有厚到把阳光完全挡住。',
  en: 'I took this photo on the evening of August 5. I had just finished dinner and stepped out of the Tieniu Village community canteen when I looked up and saw this. The Sichuan Basin is humid for much of the year, with plenty of cloudy days and not many truly clear ones. When sunlight does break through the clouds, the sky looks especially beautiful. It was still quite cloudy that evening, but the clouds were not thick enough to block the light completely.',
};

const yeYizhenCreationNote: LocalizedText = {
  zh: '这个是我在玩玩具的时候随便摆的，我觉得很好看，就先把它拍下来。我就是喜欢森林呀、小木屋呀，还有很小很小的小池塘和小丫丫。这个苔藓是我妈妈做手工用的假苔藓。我觉得把玩具放在上面，它们就像来到了大森林。',
  en: 'I put these toys together while I was playing. I thought it looked pretty, so I took a picture. I just like forests, little wooden houses, really tiny ponds, and little Yaya. The moss is pretend moss that my mum uses for crafts. When I put my toys on it, it feels like they have walked into a big forest.',
};

function yeYizhenPhoto(file: string, width: number, height: number, alt: LocalizedText, index: number): ActivityPhoto {
  return {
    ...photo(file, width, height, alt.zh, alt.en, {
      zh: `阿柑宝贝叶已臻的摄影作品（${index}）`,
      en: `Photograph ${index} by Ye Yizhen, a young R-Gan participant`,
    }),
    creationNote: yeYizhenCreationNote,
  };
}

export const exhibitionActivities = ([
  {
    id: 'pingyao-photo-exhibition',
    startDate: '2026-09-19',
    title: { zh: '山西平遥国际摄影大展', en: 'Pingyao International Photography Festival, Shanxi' },
    summary: {
      zh: '2026 年 9 月 19 日至 23 日，第 26 届平遥国际摄影大展儿童青少年单元“青衿瞳：我们追求的样子”在山西平遥武庙展区举行。应策展人周煜嵋老师邀请，阿柑少年 Nathaniel Shi、戴钺（豹猫）和阿柑宝贝叶已臻，带着各自的摄影作品参展。\n\n没有限定题材，孩子们用自己的眼睛寻找、记录生活中的美好。当孩子们拍下的日常与古老建筑相遇，也邀请更多大人蹲下来，看看他们眼中的世界。',
      en: 'From September 19 to 23, 2026, the youth section of the 26th Pingyao International Photography Festival, “Through Young Eyes: What We Aspire To,” was held at the Martial Temple in Pingyao, Shanxi. At the invitation of curator Zhou Yumei, R-Gan Junior members Nathaniel Shi and Dai Yue (Baomao), along with young R-Gan participant Ye Yizhen, exhibited their photographs.\n\nThere was no assigned theme. The children looked for beauty in everyday life and captured what they saw. Set against the historic buildings, their photographs invited adults to crouch down and see the world through their eyes.',
    },
    photos: [
      {
        ...photo('pingyao-tieniu-sunset', 2200, 1650, '《铁牛村的夏日夕阳》中，夕阳映出云层和屋檐的轮廓', 'In Summer Sunset in Tieniu Village, evening light outlines clouds and rooftops', {
          zh: 'Nathaniel Shi《铁牛村的夏日夕阳》', en: 'Nathaniel Shi, Summer Sunset in Tieniu Village',
        }),
        creationNote: sunsetCreationNote,
      },
      photo('pingyao-nanbaoshan-blue', 1440, 1080, '《南宝山的蓝调》中，深蓝色的天空下亮着山路灯光', 'In Nanbaoshan in Blue, lights line the mountain road beneath a deep blue sky', {
        zh: '戴钺（豹猫）《南宝山的蓝调》', en: 'Dai Yue (Baomao), Nanbaoshan in Blue',
      }),
      photo('pingyao-youth-photographs', 900, 1200, '戴钺（豹猫）的两幅摄影作品挂在平遥武庙的展架上', 'Two photographs by Dai Yue (Baomao) on display at the Pingyao Martial Temple', {
        zh: '《10 后镜头下的 20 后》与《南宝山的蓝调》展出现场',
        en: 'The 2020s Generation Through a 2010s Lens and Nanbaoshan in Blue on display',
      }),
      yeYizhenPhoto('pingyao-ye-yizhen-woodland-toys', 1280, 960, { zh: '苔藓上的布偶和玩具', en: 'A cloth doll and toys arranged on moss' }, 1),
      yeYizhenPhoto('pingyao-ye-yizhen-pond', 1280, 959, { zh: '石头围成的小池塘和一只玩具鸭', en: 'A toy duck in a tiny pond edged with stones' }, 2),
      yeYizhenPhoto('pingyao-ye-yizhen-forest-figures', 1280, 960, { zh: '藏在苔藓里的两只玩具小人', en: 'Two toy figures tucked among the moss' }, 3),
      yeYizhenPhoto('pingyao-ye-yizhen-mushroom', 960, 1280, { zh: '苔藓上的红色白点小蘑菇', en: 'A red, white-spotted toy mushroom on moss' }, 4),
      photo('pingyao-tieniu-sunset-on-display', 900, 1200, '现场展出的《铁牛村的夏日夕阳》', 'Summer Sunset in Tieniu Village on display'),
      photo('pingyao-venue', 1200, 900, '平遥武庙展区的展览说明牌', 'An exhibition sign in the Pingyao Martial Temple venue'),
      exhibitionPanel('pingyao-participant-poster', 1280, 1810, {
        zh: '第 26 届平遥国际摄影大展儿童青少年单元参展名单',
        en: 'List of exhibitors in the youth section of the 26th Pingyao International Photography Festival',
      }),
    ],
    href: '/impact/awards#pingyao-photo-exhibition',
    linkLabel: exhibitionLink,
  },
  {
    id: 'nyu-shanghai-exhibition',
    startDate: '2026-10-26',
    title: { zh: '上海纽约大学展览', en: 'Exhibition at NYU Shanghai' },
    openingPairCaption: { zh: '双语展览前言与海报', en: 'Bilingual exhibition introduction and poster' },
    summary: {
      zh: '2026 年 10 月 26 日至 11 月 26 日，阿柑少年成员 Nate 带着双语展文《学会扎根》参加了上海纽约大学的「盖娅共域 2026：再·生」展览。他从自己在铁牛村的成长讲起，写到照料柑橘树和发起阿柑少年生活共创营的经历。',
      en: 'From October 26 to November 26, 2026, R-Gan Junior member Nate’s bilingual essay Learning to Be Rooted appeared in Gaia Commons 2026: Re·Generation at NYU Shanghai. He writes about growing up in Tieniu Village, tending citrus trees, and starting the R-Gan Junior Life Co-creation Camp.',
    },
    photos: [
      exhibitionPanel('nyu-shanghai-exhibition-preface', 2034, 2880, {
        zh: '「盖娅共域 2026：再·生」双语展览前言',
        en: 'Bilingual introduction to Gaia Commons 2026: Re·Generation',
      }),
      exhibitionPanel('nyu-shanghai-exhibition-poster', 1279, 1812, {
        zh: '「盖娅共域 2026：再·生」展览海报',
        en: 'Gaia Commons 2026: Re·Generation exhibition poster',
      }),
      photo('nyu-shanghai-exhibition-panels', 1200, 900, '上海纽约大学展览现场的展板和作品', 'Exhibition panels and artwork on display at NYU Shanghai'),
      photo('nyu-shanghai-exhibition-visitors', 1200, 900, '观众在上纽大展厅参观展板', 'Visitors looking at exhibition panels at NYU Shanghai'),
      photo('nyu-shanghai-the-nest', 900, 1200, '上海纽约大学「巢」展览空间', 'The Nest exhibition space at NYU Shanghai'),
    ],
    href: '/impact/awards#nyu-shanghai-exhibition',
    linkLabel: exhibitionLink,
    document: {
      href: '/images/activities/nate-learning-to-be-rooted.pdf',
      label: { zh: '阅读双语展文《学会扎根》（PDF）', en: 'Read Learning to Be Rooted (bilingual PDF)' },
    },
  },
] satisfies RecentActivity[]).sort(newestFirst);

export const teaForTeachersActivity: RecentActivity = {
  id: 'tea-for-teachers',
  startDate: '2026-11-06',
  title: { zh: '成都天立国高教师公益茶会系列（Tea for Teachers）', en: 'Tea for Teachers at Chengdu Tianli' },
  summary: {
    zh: '2026 年 11 月 6 日，阿柑少年成员 Nate 在「Tea for Teachers」系列公益茶会的首个试点学校成都天立国高举办茶会。12 位老师和 1 位校长参加，共 13 人。他布置茶席、介绍茶叶，还用英语带领大家伸展身体、喝三碗静心茶。茶会后，所有老师都表示喝茶让身心放松了下来。',
    en: 'On November 6, 2026, R-Gan Junior member Nate hosted a gathering at Chengdu Tianli, the first school to pilot the Tea for Teachers series. Twelve teachers and one principal attended, thirteen in all. He set the tea table, introduced the tea, and led the group in English through stretches and three bowls of tea drunk mindfully. Afterwards, all the teachers said the tea helped them relax both physically and mentally.',
  },
  photos: teaForTeachersPhotos,
  href: '/programs/action-group#tea-life',
  linkLabel: { zh: '了解茶生活计划', en: 'Explore the Tea Life Initiative' },
};

const johnLockeCertificate = exhibitionPanel('john-locke-2026-certificate', 1203, 1700, {
  zh: 'Nathaniel Shi 的 John Locke 全球写作竞赛公共政策组嘉许证书',
  en: 'Nathaniel Shi’s Commendation certificate in Public Policy from the John Locke Institute Global Essay Prize',
});

export const johnLockeAward: RecentActivity = {
  id: 'john-locke-2026-commendation',
  startDate: '2026-10-03',
  title: {
    zh: 'John Locke 全球写作竞赛·公共政策组嘉许',
    en: 'John Locke Global Essay Prize: Public Policy Commendation',
  },
  summary: {
    zh: '2026 年 6 月，阿柑少年成员 Nate（Nathaniel Shi）向英国 John Locke Institute 全球写作竞赛提交了公共政策组论文《长期环境政策应采用怎样的贴现率？为什么？》。10 月 3 日，他获颁 Commendation（嘉许）。\n\n论文以四川蒲江铁牛村的柑橘园生态转型为例，讨论长期环境政策如何衡量未来的生态损失，以及怎样帮助果农承担转型初期的成本。',
    en: 'In June 2026, R-Gan Junior member Nate (Nathaniel Shi) submitted “What Discount Rate Should Be Applied to Long-run Environmental Policies? Why?” in Public Policy to the John Locke Institute Global Essay Prize. He received a Commendation on 3 October.\n\nUsing the shift to ecological citrus farming in Tieniu Village, Sichuan, the essay asks how long-run environmental policy should value future ecological losses and how it can help growers bear the upfront costs of transition.',
  },
  photos: [johnLockeCertificate],
  href: '/impact/awards#john-locke-2026-commendation',
  linkLabel: { zh: '查看荣誉记录与论文截图', en: 'View the award and essay images' },
};

function essayPreview(file: string, caption: LocalizedText): ActivityPhoto {
  return { ...photo(file, 1469, 1900, caption.zh, caption.en, caption), watermarkedPreview: true };
}

export const johnLockeAwardPhotos: readonly ActivityPhoto[] = [
  johnLockeCertificate,
  essayPreview('john-locke-2026-essay-page-1', { zh: '参赛论文第 1 页：标题', en: 'Essay page 1: title' }),
  essayPreview('john-locke-2026-essay-page-2', { zh: '参赛论文第 2 页：引言', en: 'Essay page 2: introduction' }),
  essayPreview('john-locke-2026-essay-page-3', { zh: '参赛论文第 3 页：拉姆齐公式框架', en: 'Essay page 3: Ramsey equation framework' }),
];

export const johnLockeAwardNotes: readonly LocalizedText[] = [
  {
    zh: '据 Shiv Nadar School 的参赛报道，本届竞赛收到来自 183 个国家的 100,227 份投稿，约 17.5% 入围。',
    en: 'Shiv Nadar School reported that the competition received 100,227 submissions from 183 countries, with about 17.5% shortlisted.',
  },
  {
    zh: 'Commendation 是赛后授予的嘉许。The Hockaday School 将这一等级描述为约前 10% 的作品。',
    en: 'Commendation is a distinction awarded after judging. The Hockaday School describes it as recognition for roughly the top 10% of essays.',
  },
];

export const recentActivities = ([
  teaForTeachersActivity,
  johnLockeAward,
  ...exhibitionActivities,
  {
    id: 'summer-co-creation-camp',
    startDate: '2026-07-28',
    title: { zh: '阿柑少年生活共创营', en: 'R-Gan Junior Life Co-creation Camp' },
    summary: {
      zh: '2026 年 7 月 28 日至 8 月 1 日，11 个孩子、10 个家庭在南宝山和铁牛村一起度过了 5 天 4 夜。大家一起徒步、喝茶、做饭和共创，也把各自想继续做的小行动带回了家。',
      en: 'From July 28 to August 1, 2026, eleven young people from ten families spent five days and four nights together in Nanbaoshan and Tieniu Village. They hiked, shared tea, cooked, created together, and chose small actions to continue at home.',
    },
    photos: [
      photo('summer-camp-forest', 1200, 800, '生活共创营的伙伴走进南宝山的蕨类森林', 'Camp participants exploring the fern forest in Nanbaoshan'),
      photo('summer-camp-cooking', 1200, 801, '生活共创营的伙伴在厨房一起准备饭菜', 'Camp participants preparing a meal together'),
      photo('summer-camp-closing', 1200, 800, '生活共创营的青少年与家庭在收官时合影', 'Young people and families together at the end of camp'),
    ],
    href: '/programs/life-co-creation-camp',
    linkLabel: { zh: '了解生活共创营', en: 'Explore the Life Co-creation Camp' },
  },
] satisfies RecentActivity[]).sort(newestFirst);
