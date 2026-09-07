<script lang="ts">
	import { PUBLIC_BASE_URL } from '$env/static/public';
	import { page } from '$app/state';
	import LOGO from '$lib/assets/favicon.webp';
	import SvelteSeo from 'svelte-seo';
	/**
	 * Page type controls default robots behavior and JSON-LD schema:
	 *   article – Article schema, indexed
	 *   page    – WebPage schema, indexed (default)
	 *   legal   – WebPage schema, indexed
	 *   utility – no JSON-LD, noindex by default
	 */
	type PageType = 'article' | 'page' | 'legal' | 'utility';

	let {
		title,
		description,
		keywords,
		canonical,
		robots,
		pageType = 'page',
		pubDate,
		modDate
	}: {
		title?: string;
		description?: string;
		keywords?: string[];
		/**
		 * baseUrl 之后的规范链接部分，例如："/generator/zalgo"
		 */
		canonical?: string;
		/**
		 * Robots meta tag content.
		 * Defaults to "noindex, nofollow" for utility pages, "index, follow" for all others.
		 */
		robots?: string;
		/**
		 * Controls JSON-LD schema type and default robots behavior.
		 * @default 'page'
		 */
		pageType?: PageType;
		/**
		 * 发布时间
		 */
		pubDate?: string;
		/**
		 * 修改时间
		 */
		modDate?: string;
	} = $props();

	// 默认 TDK 配置
	const DEFAULT_TITLE = "Dkphhh's Murmurs";
	const DEFAULT_DESCRIPTION = 'Dkphhh 的个人网站，是日记本，是收藏夹，也是笔记本和闲言碎语集子。';
	const DEFAULT_KEYWORDS: string[] = ['dkphhh', 'murmurs', '博客', 'tweet', '心情'];

	/**
	 * Use the provided title as-is. Fall back to the site name only when
	 * no title is supplied. Each page is expected to supply a complete,
	 * keyword-targeted title string.
	 */
	let seoTitle = $derived(title ? title + ' | ' + DEFAULT_TITLE : DEFAULT_TITLE);

	/**
	 * 生成最终的页面描述
	 */
	let seoDescription = $derived(description || DEFAULT_DESCRIPTION);

	/**
	 * 生成最终的关键词列表
	 */
	let seoKeywords = $derived(
		keywords
			? [...new Set([...keywords, ...DEFAULT_KEYWORDS])].join(', ')
			: DEFAULT_KEYWORDS.join(', ')
	);

	// ISO 8601 格式的发布时间和修改时间
	let isoPubDate = $derived(pubDate ? new Date(pubDate).toISOString() : undefined);
	let isoModDate = $derived(modDate ? new Date(modDate).toISOString() : undefined);

	/**
	 * Effective robots directive.
	 * utility pages are noindex by default; all others default to index, follow.
	 */
	let effectiveRobots = $derived(
		robots ?? (pageType === 'utility' ? 'noindex, nofollow' : 'index, follow')
	);

	/**
	 * 生成规范链接
	 */
	let canonicalUrl = $derived.by(() => {
		if (canonical) {
			return `${PUBLIC_BASE_URL}${canonical}`;
		}
		return PUBLIC_BASE_URL + page.url.pathname;
	});

	/**
	 * JSON-LD schema per page type.
	 * - tool    → SoftwareApplication (highlights the product offer)
	 * - article → Article (supports author and date signals)
	 * - page / legal → WebPage
	 * - utility → no structured data (page is noindex anyway)
	 */
	let jsonLd = $derived.by(() => {
		if (pageType === 'article') {
			return {
				'@context': 'https://schema.org',
				'@type': 'Article',
				headline: seoTitle,
				description: seoDescription,
				url: canonicalUrl,
				datePublished: isoPubDate,
				dateModified: isoModDate ?? isoPubDate,
				author: {
					'@type': 'Person',
					name: 'Dkphhh'
				},
				publisher: {
					'@type': 'Organization',
					name: 'Video to Text'
				}
			} as const;
		}
		if (pageType === 'utility') {
			return undefined;
		}
		// page | legal
		return {
			'@context': 'https://schema.org',
			'@type': 'WebPage',
			name: seoTitle,
			description: seoDescription,
			url: canonicalUrl
		} as const;
	});

	// OG type: article pages use "article", everything else uses "website"
	let ogType = $derived(pageType === 'article' ? 'article' : 'website');
</script>

<SvelteSeo
	title={seoTitle}
	description={seoDescription}
	keywords={seoKeywords}
	canonical={canonicalUrl}
	openGraph={{
		title: seoTitle,
		description: seoDescription,
		//@ts-expect-error seo 包有类型错误，这里应该有 image 字段
		image: LOGO,
		url: canonicalUrl,
		type: ogType,
		article: {
			published_time: isoPubDate,
			modified_time: isoModDate
		}
	}}
	twitter={{
		card: 'summary_large_image',
		title: seoTitle,
		creator: '@dkphhhhd',
		description: seoDescription,
		image: LOGO
	}}
	{jsonLd}
/>

<svelte:head>
	<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
	<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
	<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
	<link rel="icon" type="image/ico" sizes="16x16" href="/favicon.ico" />
	<link rel="manifest" href="/site.webmanifest" />

	<meta name="robots" content={effectiveRobots} />

	<!-- Google tag (gtag.js) -->
	<script async src="https://www.googletagmanager.com/gtag/js?id=G-V30WGCKEP5"></script>
	<script>
		/* eslint-disable */
		window.dataLayer = window.dataLayer || [];
		function gtag() {
			dataLayer.push(arguments);
		}
		gtag('js', new Date());

		gtag('config', 'G-V30WGCKEP5');
	</script>

	<link
		rel="alternate"
		type="application/rss+xml"
		title="Dkphhh's Murmurs"
		href={new URL('rss.xml', PUBLIC_BASE_URL).toString()}
	/>
	<link rel="sitemap" href={new URL('sitemap.xml', PUBLIC_BASE_URL).toString()} />
</svelte:head>
