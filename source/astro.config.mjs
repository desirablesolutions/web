// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	// Pages, content, styles and (via tsconfig alias) everything else live in the
	// MVC tree under code/.
	srcDir: './code',
	site: 'https://desirablesolutions.com',
	// Inline stylesheets directly into HTML so first load on cleared cache
	// NEVER dumps unstyled content even on slow links or mid-deploy CDN propagation.
	build: {
		inlineStylesheets: 'always',
	},
	prefetch: {
		defaultStrategy: 'hover',
	},
	integrations: [mdx(), sitemap(), react()],
	vite: {
		cacheDir: process.env.NODE_ENV === 'production' ? './node_modules/.vite-prod' : './node_modules/.vite-dev',
		plugins: [tailwindcss()],
		build: {
			rolldownOptions: {
				output: {
					codeSplitting: {
						groups: [
							{ name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 40 },
							{ name: 'vendor-three', test: /node_modules[\\/](three|@react-three)[\\/]/, priority: 35 },
							{ name: 'vendor-pixi', test: /node_modules[\\/]pixi\.js[\\/]/, priority: 35 },
							{ name: 'vendor-motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/, priority: 30 },
							{ name: 'vendor-katex', test: /node_modules[\\/]katex[\\/]/, priority: 30 },
							{ name: 'vendor-icons', test: /node_modules[\\/]lucide-react[\\/]/, priority: 25 },
						],
					},
				},
			},
		},
	},
});
