import type { ActionProgramId } from './actionPrograms';
import type { LocalizedText } from '@/lib/brand';

export const programHighlights: Partial<Record<ActionProgramId, readonly { label: LocalizedText; href: string }[]>> = {
  'action-group': [
    { label: { zh: '教师公益茶会 · 成都天立', en: 'Tea for Teachers · Chengdu Tianli' }, href: '/programs/action-group#tea-life' },
  ],
  'life-co-creation-camp': [
    { label: { zh: '夏日共创 · 5 天 4 夜', en: 'Summer camp · 5 days, 4 nights' }, href: '/programs/life-co-creation-camp#summer-co-creation-camp' },
  ],
};
