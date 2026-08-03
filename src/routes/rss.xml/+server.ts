import { postsManager } from '$lib/content/content-reader';
import { PUBLIC_BASE_URL } from '$env/static/public';
import type { RequestHandler } from '@sveltejs/kit';

export const prerender = true

const SITE_TITLE = "Dkphhh's Murmurs";
const SITE_DESCRIPTION = 'Dkphhh的个人网站，是日记本，是收藏夹，也是笔记本和闲言碎语集子。';

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getPostDate(post: PostEntry): Date {
  const fm = post.frontMatter;
  if (fm.category === 'reading') {
    return fm.published ?? fm.saved;
  }
  return fm.created;
}

export const GET: RequestHandler = () => {
  const allPosts = postsManager.getAllPosts();

  const items = allPosts
    .map((post) => {
      const url = `${PUBLIC_BASE_URL}/${post.frontMatter.category}/${post.slug}`;
      const date = getPostDate(post);
      const title = escapeXml(post.frontMatter.title);
      const description = escapeXml(post.frontMatter.description || "");
      const categories = (post.frontMatter.tags ?? [])
        .map((t) => `      <category>${escapeXml(t)}</category>`)
        .join('\n');

      return `<item>
      <title>${title}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${date.toUTCString()}</pubDate>
      <description>${description}</description>
${categories}
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <link>${PUBLIC_BASE_URL}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>zh-cn</language>
    <atom:link href="${PUBLIC_BASE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' }
  });
};
