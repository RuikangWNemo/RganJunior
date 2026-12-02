import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fieldNotesRepository, mergePublishedArticles } from './publicRepository';
import type { FieldNote } from '@/types/field-notes';
import { articleAuthorPortraits } from '@/content/articleAuthorPortraits';

const { listPublished } = vi.hoisted(() => ({ listPublished: vi.fn() }));

vi.mock('@/services/field-notes', () => ({
  listPublishedFieldNotes: (...args: unknown[]) => listPublished(...args),
  getFieldNoteBySlug: vi.fn(),
}));

describe('public Field Notes repository', () => {
  beforeEach(() => listPublished.mockReset());

  it.each(Object.keys(articleAuthorPortraits))('uses the existing portrait for published author %s', async (slug) => {
    listPublished.mockResolvedValue([{
      id: 10, slug: 'portrait-check', title: 'Portrait check', status: 'published', visibility: 'public',
      field_note_authors: [{ people: { slug, display_name: 'Author' } }],
    }]);
    const notes = await fieldNotesRepository.listPublishedNotes({ language: 'zh' });
    expect(notes.find((note) => note.slug === 'portrait-check')?.authors[0].avatar)
      .toBe(articleAuthorPortraits[slug]);
  });

  it('uses an existing activity photograph as an imported story cover', async () => {
    listPublished.mockResolvedValue([{
      id: 11, slug: 'tea-for-teachers-chengdu-tianli', title: '给老师们泡三碗茶',
      status: 'published', visibility: 'public',
      content_html: '<p>茶会</p><img src="/images/activities/teachers-tea-group.webp" alt="茶会合照" />',
    }]);
    const notes = await fieldNotesRepository.listPublishedNotes({ language: 'zh' });
    expect(notes.find(note => note.slug === 'tea-for-teachers-chengdu-tianli')?.cover)
      .toBe('/images/activities/teachers-tea-group.webp');
  });

  it('uses the approved Nate byline only on the tea story', async () => {
    listPublished.mockResolvedValue(['tea-for-teachers-chengdu-tianli', 'another-story'].map(slug => ({
      id: 12, slug, title: 'Story', status: 'published', visibility: 'public',
      field_note_authors: [{ people: { slug: 'nateshi-94403ff7', display_name: 'Nate', nature_name: '液态氧' } }],
    })));
    const notes = await fieldNotesRepository.listPublishedNotes({ language: 'zh' });
    expect(notes.find(note => note.slug === 'tea-for-teachers-chengdu-tianli')?.authors[0].name)
      .toEqual({ zh: 'Nate', en: 'Nate' });
    expect(notes.find(note => note.slug === 'another-story')?.authors[0].name.zh).toBe('液态氧');
  });

  it('deduplicates the original and managed article by stable slug', () => {
    const old = { slug: 'same-story', title: { zh: 'Old', en: 'Old' } } as FieldNote;
    const managed = { slug: 'same-story', title: { zh: 'Edited', en: 'Edited' } } as FieldNote;
    expect(mergePublishedArticles([old], [managed])).toEqual([managed]);
  });

  it('returns no synthetic samples when records are not both published and public', async () => {
    listPublished.mockResolvedValue([
      { id: 1, slug: 'draft', title: '草稿', status: 'draft', visibility: 'private' },
      { id: 2, slug: 'members-only', title: '成员文章', status: 'published', visibility: 'members' },
    ]);

    const notes = await fieldNotesRepository.listPublishedNotes({ language: 'zh' });
    expect(notes.map((note) => note.slug)).toEqual(['summer-co-creation-camp-invitation']);
    expect(notes.some((note) => ['draft', 'members-only'].includes(note.slug))).toBe(false);
  });
});
