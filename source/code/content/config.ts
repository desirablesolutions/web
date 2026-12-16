import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
// Imported straight from `zod` rather than `astro/zod`: this project resolves
// zod v4 at the root (matching Astro's own `zod` dependency), whereas the
// `astro/zod` re-export is typed against an older BaseSchema union and makes a
// valid v4 schema fail to type-check.
import { z } from 'zod';

const blog = defineCollection({
	// `base` is project-root relative: the tree is rooted at `code/` (srcDir).
	loader: glob({ base: './code/content/blog', pattern: '**/*.{md,mdx}' }),
	// `heroImage` is declared as a plain relative-path string rather than via
	// the `image()` helper. Astro's zod build ships zod v3 types while this
	// project resolves zod v4 types, so `image()` fails to type-check against
	// `BaseSchema`. A string keeps the schema portable; the entries in
	// entries in `content/blog/` already point at real files under `assets/`.
	schema: z.object({
		title: z.string(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		heroImage: z.string().optional(),
		/** Single-word channel the entry is filed under. */
		category: z
			.enum(['Kernel', 'Theory', 'Economy', 'Registry', 'Field'])
			.default('Field'),
		tags: z.array(z.string()).default([]),
		author: z.string().default('The Architect'),
		featured: z.boolean().default(false),
	}),
});

export const collections = { blog };