import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { svelteSitemap } from 'svelte-sitemap/vite';
import { loadEnvFile } from 'node:process';

loadEnvFile();
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL;
if (!PUBLIC_BASE_URL) throw new Error('环境变量 PUBLIC_BASE_URL 未定义。');

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// svelte-sitemap 搭配 Cloudflare adapter 使用时需要剔除 sitemap.xml
			adapter: adapter({
				routes: { include: ['/*'], exclude: ['<all>', '/sitemap.xml'] },
				fallback: 'spa'
			}),
			extensions: ['.svelte']
		}),
		svelteSitemap({ domain: PUBLIC_BASE_URL, outDir: '.svelte-kit/cloudflare' })
	]
});
