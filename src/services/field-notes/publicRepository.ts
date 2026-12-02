import { articleTranslations, articleAuthorNames } from '@/content/articleTranslations';
import { articleAuthorPortraits } from '@/content/articleAuthorPortraits';
import { voiceStories } from '@/content/voiceStories';
import { correctedArticleCopy } from '@/content/articleCorrections';
import communityMascot from '@/assets/mascot-wide.png';
import villageIllustration from '@/assets/village-illustration.webp';
import { pickLocalized, type SiteLanguage } from '@/lib/brand';
import { getSupabaseClient } from '@/lib/supabase/client';
import { getFieldNoteBySlug, listPublishedFieldNotes } from '@/services/field-notes';
import { refreshStoredMediaUrls } from '@/services/media';
import type { FieldNote, FieldNotePerson, FieldNoteTopic } from '@/types/field-notes';

export interface FieldNoteQuery {
  language: SiteLanguage;
  search?: string;
  personSlug?: string;
  topicSlug?: string;
  featuredOnly?: boolean;
}

export interface FieldNoteRepository {
  listPublishedNotes(query: FieldNoteQuery): Promise<FieldNote[]>;
  getPublishedNoteBySlug(slug: string): Promise<FieldNote | null>;
}

type PublicNoteRecord = Record<string, unknown>;

function normalizeSearch(value: string): string {
  return value.trim().toLocaleLowerCase();
}

function noteAuthors(note: FieldNote): FieldNotePerson[] {
  return note.authors;
}

function noteTopics(note: FieldNote): FieldNoteTopic[] {
  return note.topics;
}

function buildSearchText(note: FieldNote, language: SiteLanguage): string {
  return normalizeSearch([
    pickLocalized(note.title, language),
    pickLocalized(note.excerpt, language),
    ...noteAuthors(note).flatMap((person) => [
      pickLocalized(person.name, language),
      pickLocalized(person.identityLabel, language),
    ]),
    ...noteTopics(note).map((topic) => pickLocalized(topic.name, language)),
  ].join(' '));
}

function sortNotes(notes: FieldNote[]): FieldNote[] {
  return [...notes].sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));
}

function asRecord(value: unknown): PublicNoteRecord | null {
  return value && typeof value === 'object' ? value as PublicNoteRecord : null;
}

function nestedRecords(value: unknown): PublicNoteRecord[] {
  return Array.isArray(value)
    ? value.map(asRecord).filter((row): row is PublicNoteRecord => Boolean(row))
    : [];
}

async function mediaUrl(record: PublicNoteRecord): Promise<string> {
  const mediaRows = nestedRecords(record.field_note_media);
  const coverId = Number(record.cover_media_id) || null;
  const media = mediaRows
    .map((row) => ({ relation: row, asset: asRecord(row.media_assets) }))
    .find(({ relation, asset }) => Boolean(asset) && (
      Number(asset?.id) === coverId || relation.usage_role === 'cover'
    ))?.asset;
  if (!media) {
    const original = voiceStories.find((story) => story.slug === record.slug);
    if (original) return original.cover;
    const photos = [...String(record.content_html || '').matchAll(/<img[^>]+src="([^"\s]+)"/g)];
    const photo = photos.find((match) => (match[1].startsWith('/stories/') || match[1].startsWith('/images/activities/')) && !/\.gif$/i.test(match[1]));
    return photo?.[1] || villageIllustration;
  }

  const bucket = String(media.storage_bucket ?? '');
  const path = String(media.storage_path ?? '');
  if (!bucket || !path) return villageIllustration;
  const storage = getSupabaseClient().storage.from(bucket);
  if (bucket === 'public-media') return storage.getPublicUrl(path).data.publicUrl;
  const { data, error } = await storage.createSignedUrl(path, 60 * 60);
  return error || !data?.signedUrl ? villageIllustration : data.signedUrl;
}

function mappedAuthors(record: PublicNoteRecord): FieldNotePerson[] {
  const authors = nestedRecords(record.field_note_authors)
    .map((row) => asRecord(row.people))
    .filter((person): person is PublicNoteRecord => Boolean(person))
    .map((person): FieldNotePerson => {
      // This story was approved with Nate's byline; keep his profile nickname unchanged.
      const approvedByline = record.slug === 'tea-for-teachers-chengdu-tianli' && person.slug === 'nateshi-94403ff7'
        ? 'Nate' : undefined;
      const byline = approvedByline || String(person.nature_name || person.display_name || '');
      return {
        slug: String(person.slug ?? 'community-author'),
        name: {
          zh: byline || '社群作者',
          en: approvedByline || articleAuthorNames[byline] || byline || 'Community author',
        },
        identityLabel: { zh: '社群作者', en: 'Community author' },
        introduction: { zh: '', en: '' },
        avatar: articleAuthorPortraits[String(person.slug)] || communityMascot,
      };
    });
  return authors;
}

async function resolvedContentHtml(record: PublicNoteRecord) {
  const assets = nestedRecords(record.field_note_media)
    .map((row) => asRecord(row.media_assets))
    .filter((asset): asset is PublicNoteRecord => Boolean(asset))
    .map((asset) => ({
      storage_bucket: String(asset.storage_bucket ?? ''),
      storage_path: String(asset.storage_path ?? ''),
    }))
    .filter((asset) => asset.storage_bucket && asset.storage_path);
  return refreshStoredMediaUrls(
    typeof record.content_html === 'string' ? record.content_html : undefined,
    assets,
  );
}

function mappedTopics(record: PublicNoteRecord): FieldNoteTopic[] {
  return nestedRecords(record.field_note_topics)
    .map((row) => asRecord(row.topics))
    .filter((topic): topic is PublicNoteRecord => Boolean(topic))
    .map((topic) => ({
      slug: String(topic.slug ?? 'community'),
      name: {
        zh: String(topic.name_zh || topic.name_en || '社群文章'),
        en: String(topic.name_en || topic.name_zh || "Community article"),
      },
      shortName: {
        zh: String(topic.name_zh || topic.name_en || '社群'),
        en: String(topic.name_en || topic.name_zh || 'Community'),
      },
      description: { zh: String(topic.description ?? ''), en: String(topic.description ?? '') },
    }));
}

async function mapDatabaseNote(value: unknown): Promise<FieldNote | null> {
  const record = asRecord(value);
  if (!record || record.status !== 'published' || record.visibility !== 'public') return null;
  const title = String(record.title ?? '').trim();
  const slug = String(record.slug ?? '').trim();
  if (!title || !slug) return null;
  const authors = mappedAuthors(record);
  const topics = mappedTopics(record);
  const language = record.language === 'en' ? 'en' : 'zh';
  const excerpt = String(record.excerpt ?? '').trim();
  const plainText = String(record.content ?? '');
  const original = voiceStories.find((story) => story.slug === slug);
  const translated = articleTranslations[slug];
  const publishedAt = original?.displayDate || String(record.published_at || record.updated_at || '').slice(0, 10);

  return {
    slug,
    title: { zh: correctedArticleCopy(slug, title), en: translated?.title || original?.title.en || title },
    excerpt: { zh: translated?.excerptZh || excerpt, en: translated?.excerpt || original?.description.en || excerpt },
    authorSlugs: authors.map((author) => author.slug),
    topicSlugs: topics.map((topic) => topic.slug),
    publishedAt,
    readingMinutes: Math.max(1, Math.ceil((language === 'zh' ? plainText.length : plainText.split(/\s+/).length) / (language === 'zh' ? 420 : 220))),
    featuredRank: record.featured === true ? 1 : undefined,
    cover: await mediaUrl(record),
    coverAlt: { zh: correctedArticleCopy(slug, title), en: translated?.title || original?.coverAlt.en || title },
    contentHtml: correctedArticleCopy(slug, await resolvedContentHtml(record)),
    contentHtmlEn: translated?.html || original?.bodyHtml.en,
    originalUrl: original?.originalUrl,
    plainContent: plainText,
    authors,
    topics,
  };
}

async function databaseNotes(language?: SiteLanguage): Promise<FieldNote[]> {
  const rows = await listPublishedFieldNotes(undefined, 100);
  const mapped = await Promise.all(rows.map(mapDatabaseNote));
  return mapped.filter((note): note is FieldNote => Boolean(note));
}

export function filterPublishedNotes(notes: FieldNote[], query: FieldNoteQuery): FieldNote[] {
  const search = normalizeSearch(query.search ?? '');
  const matches = notes.filter((note) => {
    if (query.featuredOnly && !note.featuredRank) return false;
    if (query.personSlug && !note.authorSlugs.includes(query.personSlug)) return false;
    if (query.topicSlug && !note.topicSlugs.includes(query.topicSlug)) return false;
    if (search && !buildSearchText(note, query.language).includes(search)) return false;
    return true;
  });
  if (query.featuredOnly) {
    return [...matches].sort((left, right) => (left.featuredRank ?? 99) - (right.featuredRank ?? 99));
  }
  return sortNotes(matches);
}

export function peopleFromPublishedNotes(notes: FieldNote[]): FieldNotePerson[] {
  const people = new Map<string, FieldNotePerson>();
  notes.forEach((note) => note.authors.forEach((person) => people.set(person.slug, person)));
  return [...people.values()].sort((left, right) => left.name.zh.localeCompare(right.name.zh, 'zh-CN'));
}

export function topicsFromPublishedNotes(notes: FieldNote[]): FieldNoteTopic[] {
  const topics = new Map<string, FieldNoteTopic>();
  notes.forEach((note) => note.topics.forEach((topic) => topics.set(topic.slug, topic)));
  return [...topics.values()].sort((left, right) => left.name.zh.localeCompare(right.name.zh, 'zh-CN'));
}


// The invitation is already published on the site. Founder stories are now
// managed in the database, so they never fall back after being unpublished.
function existingProjectLetters(): FieldNote[] {
  return voiceStories.filter((story) => story.kind === 'project-letter').map((story) => ({
    slug: story.slug, title: story.title, excerpt: story.description,
    authorSlugs: ['founding-team'], topicSlugs: ['project-letter'],
    publishedAt: story.displayDate, readingMinutes: 5,
    cover: story.cover, coverAlt: story.coverAlt,
    contentHtml: story.bodyHtml.zh, contentHtmlEn: story.bodyHtml.en,
    originalUrl: story.originalUrl,
    authors: [{ slug: 'founding-team', name: story.author, identityLabel: story.kindLabel,
      introduction: { zh: '', en: '' },
      displayName: { zh: 'Nate、天时与发起小组', en: 'Nate, Tianshi & team' },
      avatar: articleAuthorPortraits['nateshi-94403ff7'],
      portraitGroup: [articleAuthorPortraits['nateshi-94403ff7'], articleAuthorPortraits['article-author-tianshi']],
    }],
    topics: [{ slug: 'project-letter', name: story.kindLabel, shortName: story.kindLabel,
      description: { zh: '', en: '' } }],
  }));
}

export function mergePublishedArticles(existing: FieldNote[], managed: FieldNote[]): FieldNote[] {
  const bySlug = new Map(existing.map((note) => [note.slug, note]));
  managed.forEach((note) => bySlug.set(note.slug, note));
  return [...bySlug.values()];
}

export const fieldNotesRepository: FieldNoteRepository = {
  async listPublishedNotes(query) {
    return filterPublishedNotes(mergePublishedArticles(existingProjectLetters(), await databaseNotes(query.language)), query);
  },

  async getPublishedNoteBySlug(slug) {
    return (await mapDatabaseNote(await getFieldNoteBySlug(slug))) || existingProjectLetters().find((note) => note.slug === slug) || null;
  },
};
