/**
 * Journal (content collection) helpers shared by the index page and the
 * per-entry route, so both derive reading time and dates identically.
 */
import type { CollectionEntry } from 'astro:content';

export type JournalPost = CollectionEntry<'blog'>;

/**
 * Hero image resolver.
 *
 * Frontmatter declares `heroImage` as a path relative to `content/blog/`
 * (e.g. `../assets/blog-placeholder-3.jpg`). Because the content schema
 * uses a plain string (see /content.config.ts for why), we resolve it to a
 * real, hashed build URL through Vite's static import glob.
 *
 * Entries without a resolvable image simply render with no hero.
 */
const heroModules = import.meta.glob('../content/assets/blog-placeholder-*.jpg', {
  eager: true,
}) as Record<string, { default: string | { src?: string } }>;

/** Normalise `../../assets/foo.jpg` down to just `foo.jpg`. */
const basename = (p: string): string => p.split('/').pop() ?? p;

/** Map of `foo.jpg` -> built asset URL. */
const heroByName = new Map<string, string>(
	Object.entries(heroModules).map(([path, mod]) => {
		const def = mod.default as string | { src?: string } | undefined;
		const url = typeof def === 'string' ? def : (def?.src ?? '');
		return [basename(path), url];
	})
);

export const resolveHero = (raw?: string) =>
	raw ? heroByName.get(basename(raw)) : undefined;

/** ~220 words per minute, floored at 1. */
export const readingMinutes = (body: string | undefined): number => {
	const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 220));
};

/** Format a Date as `Sep 14, 2026`. */
export const formatDate = (d: Date): string =>
	d.toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		timeZone: 'UTC',
	});

/** Machine-friendly ISO string for <time datetime> and structured data. */
export const isoDate = (d: Date): string => d.toISOString();

/**
 * The ordered journal index — the single composition the `/journal` and
 * `/updates` route rows both consume (featured entries lead).
 */
export async function journalIndexEntries(
	getCollection: (name: 'blog') => Promise<JournalPost[]>
) {
	const posts = (await getCollection('blog')).sort(
		(a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
	);
	const ordered = [
		...posts.filter((p) => p.data.featured),
		...posts.filter((p) => !p.data.featured),
	];
	return ordered.map((post) => ({
		id: post.id,
		title: post.data.title,
		description: post.data.description,
		pubDate: formatDate(post.data.pubDate),
		category: post.data.category,
		tags: post.data.tags,
		author: post.data.author,
		featured: post.data.featured,
		readingMinutes: readingMinutes(post.body),
		heroImage: resolveHero(post.data.heroImage),
	}));
}