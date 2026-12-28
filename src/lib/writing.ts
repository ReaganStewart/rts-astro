import { getCollection, type CollectionEntry } from 'astro:content';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export type WritingEntry = CollectionEntry<'writing'>;

/** Only pieces that are published AND reviewed are ever built or listed. */
export async function getPublishedWriting(): Promise<WritingEntry[]> {
  const all = await getCollection('writing');
  return all
    .filter((p) => p.data.status === 'published' && p.data.reviewed === true)
    .sort((a, b) => b.data.publishedDate.valueOf() - a.data.publishedDate.valueOf());
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

export function readingTime(body: string | undefined): string {
  const words = (body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`\[\]()!-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 220));
  return minutes + ' min read';
}

/**
 * Reading time from the Markdown source on disk. Astro 7's content layer does not
 * expose the raw body on collection entries, so the file is read directly.
 */
export function readingTimeFor(entry: WritingEntry): string {
  const file = entry.filePath ?? join('src', 'content', 'writing', entry.id + '.md');
  let text = '';
  try {
    text = readFileSync(join(process.cwd(), file), 'utf8');
  } catch {
    text = entry.body ?? '';
  }
  // Drop the frontmatter block.
  text = text.replace(/^---\r?\n[\s\S]*?\r?\n---/, '');
  return readingTime(text);
}
