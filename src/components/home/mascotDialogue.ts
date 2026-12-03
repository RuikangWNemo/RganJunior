import type { MascotReplyKind } from '@/hooks/useMascotActions';

export type MascotLine = { zh: string; en: string };
export const MASCOT_WELCOME: MascotLine = {
  zh: '嗨，我是阿柑，一颗爱玩的耙耙柑！',
  en: 'Hi, I’m R-Gan, a playful Pa Pa Gan mandarin!',
};
export const MASCOT_LINES: Record<MascotReplyKind, readonly MascotLine[]> = {
  growing: [
    { zh: '等我一下，正在努力破土！', en: 'One moment! Growing is hard work.' },
    { zh: '是谁在叫我？我马上就长出来。', en: 'Who’s calling? I’m on my way up!' },
    { zh: '刚睡醒，头上还顶着一点土。', en: 'Just woke up. Is there soil on my head?' },
  ],
  idle: [
    { zh: '我不是在发呆，是在偷偷发芽。', en: 'Not daydreaming. Secretly sprouting.' },
    { zh: '别戳啦，我会笑成柑子瓣的。', en: 'Careful, you’ll tickle me into segments!' },
    { zh: '今天的任务：晒太阳，慢慢长大。', en: 'Today’s plan: sunshine and a little growing.' },
    { zh: '你一来，今天就甜了一点。', en: 'You just made today a little sweeter.' },
    { zh: '轻轻戳，里面装着一整个春天。', en: 'Gently! There’s a whole spring in here.' },
    { zh: '阿柑在线，烦恼暂时离线。', en: 'R-Gan is here. Worries can wait.' },
  ],
  tea: [
    { zh: '先喝口茶，再想大事情。', en: 'A little tea before the big ideas.' },
    { zh: '这杯有点烫，快乐刚刚好。', en: 'A little hot. Just the right kind of happy.' },
    { zh: '茶慢慢喝，朋友慢慢做。', en: 'Sip slowly. Friendships take their time.' },
  ],
  aroma: [
    { zh: '闻到了吗？今天有一点春天味。', en: 'Can you smell it? A little bit of spring.' },
    { zh: '我的鼻子说：这杯很有故事。', en: 'My nose says this tea has stories to tell.' },
    { zh: '嘘，让茶香先说话。', en: 'Shh. Let the tea do the talking.' },
  ],
  fly: [
    { zh: '披风就位！今天要长出一点勇气。', en: 'Cape ready! Growing a little courage today.' },
    { zh: '小柑子起飞，带上你的好奇心！', en: 'Little mandarin, lift off! Bring your curiosity.' },
    { zh: '我长大了一点点，快乐放大一整圈！', en: 'A little taller, a whole lot happier!' },
  ],
  meditate: [
    { zh: '我在放空，不是在没电。', en: 'Clearing my mind, not running out of battery.' },
    { zh: '吸一口气，给小脑袋放个假。', en: 'Take a breath. Give your mind a tiny holiday.' },
    { zh: '别急，柑子也要慢慢成熟。', en: 'No rush. Even mandarins need time to ripen.' },
  ],
};

export function pickMascotLine(kind: MascotReplyKind, previous?: MascotLine): MascotLine {
  const choices = MASCOT_LINES[kind].filter((line) => line !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}


// Fictional mascot stories, intentionally distinct from the project's real history.
export const MASCOT_STORIES: readonly (readonly MascotLine[])[] = [
  [
    { zh: '从前，有颗小柑子，以为勇敢就是一下飞很高。', en: 'A little mandarin once thought courage meant flying very high.' },
    { zh: '后来它发现，先探出一片叶子，也很了不起。', en: 'Then it found that growing one little leaf was brave, too.' },
    { zh: '所以今天，我只比昨天勇敢一点点。你呢？', en: 'Today I’m just a little braver than yesterday. How about you?' },
  ],
  [
    { zh: '有一天，我把一片叶子当成了小斗篷。', en: 'One day, I made a tiny cape out of a leaf.' },
    { zh: '风说：别急着飞，先听听自己的心跳。', en: 'The wind said: before you fly, listen to your heartbeat.' },
    { zh: '扑通，扑通——原来勇气一直住在这里！', en: 'Thump, thump! My courage was right here all along.' },
  ],
  [
    { zh: '我曾经问泥土：长大有没有快捷键呀？', en: 'I once asked the soil: is there a shortcut to growing up?' },
    { zh: '泥土递来阳光、雨水，还有一个朋友。', en: 'It sent sunshine, rain, and a friend to grow beside me.' },
    { zh: '原来有人一起慢慢长大，就是我的超能力。', en: 'Growing together turned out to be my superpower.' },
  ],
];
