import TurndownService from 'turndown';

interface FetchedArticle {
	/**
	 * 文章的标题
	 *
	 * @type {string}
	 */
	title: string;

	/**
	 * 文章作者
	 *
	 * @type {string}
	 */
	author: string;

	/**
	 * 文章描述
	 *
	 * @type {string}
	 */
	description: string;
	/**
	 * 文章的发布时间
	 *
	 * @type {string}
	 */
	published: string;

	/**
	 * 文章的来源
	 *
	 * @type {string}
	 */
	source: string;
	/**
	 * 文章链接
	 *
	 * @type {string}
	 */
	url: string;

	/**
	 * 文章的内容，markdown 格式
	 *
	 * @type {string}
	 */
	content: string;
}

/**
 * 一个将 html 转化为 markdown 的 constructor 实例
 *
 * @type {TurndownService}
 */
const turndownService: TurndownService = new TurndownService();

/**
 * 检查输入的文本是否为合法的 URL 链接格式
 *
 * 该函数使用 URL 构造函数来验证链接的合法性。
 * 合法的链接必须包含协议（如 http:// 或 https://）和有效的主机名。
 *
 * @param url - 待检查的链接文本
 * @returns 如果是合法的 URL 格式返回 true，否则返回 false
 *
 * @example
 * ```ts
 * isValidUrl("https://example.com"); // true
 * isValidUrl("http://example.com/path?query=1"); // true
 * isValidUrl("example.com"); // false (缺少协议)
 * isValidUrl("not a url"); // false
 * isValidUrl(""); // false
 * ```
 *
 * @remarks
 * - 空字符串或纯空格会被视为无效链接
 * - 必须包含有效的协议前缀（http/https 等）
 * - 相对路径（如 "/path/to/page"）会被视为无效链接
 */
export function isValidUrl(url: string | undefined): boolean {
	// 检查空字符串
	if (!url || url.trim().length === 0) {
		return false;
	}

	try {
		const urlObj = new URL(url);
		// 确保有有效的协议和主机名
		return urlObj.protocol.length > 0 && urlObj.host.length > 0;
	} catch {
		return false;
	}
}

/**
 * 通过代理 fetch 网页内容（绕过 CORS 限制）
 *
 * 由于浏览器的同源策略，前端无法直接 fetch 跨域网页。
 * 此函数通过服务端代理获取网页内容。
 *
 * @param url - 要抓取的网页 URL
 * @returns 返回 HTML 字符串
 * @throws 当请求失败或响应不成功时抛出错误
 */
async function fetchHtml(url: string): Promise<string> {
	if (!isValidUrl(url)) throw new Error(`url:${url} 不合法`);

	// 构建请求选项
	const fetchOptions: RequestInit = {
		method: 'GET',
		headers: {
			// 添加常见的 User-Agent，避免被网站拒绝
			'User-Agent':
				'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
			Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
			'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
			'Accept-Encoding': 'gzip, deflate, br',
			Connection: 'keep-alive',
			'Upgrade-Insecure-Requests': '1',
			'Sec-Fetch-Dest': 'document',
			'Sec-Fetch-Mode': 'navigate',
			'Sec-Fetch-Site': 'none',
			'Cache-Control': 'max-age=0'
		},
		signal: AbortSignal.timeout(25000) // 25 秒超时
	};

	const response = await fetch(url, fetchOptions);

	if (!response.ok) {
		throw new Error(
			JSON.stringify({
				error: `Fetch failed with status ${response.status}`,
				status: response.status,
				url
			})
		);
	}

	// 检查响应类型
	const contentType = response.headers.get('content-type') || '';
	if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
		throw new Error(
			JSON.stringify({
				error: `Unexpected content type: ${contentType}`,
				url
			})
		);
	}

	// 获取响应内容
	const html = await response.text();

	if (!html) {
		throw new Error('获取的 HTML 内容为空');
	}

	return html;
}

/**
 * 抓取链接内的文章，转化为 Markdown 格式的文本
 *
 * 该函数会：
 * 1. 直接 fetch 获取网页 HTML（Node 环境，无跨域限制）
 * 2. 使用 @extractus/article-extractor 提取文章内容
 * 3. 将正文 HTML 转换为 Markdown 格式
 * 4. 返回结构化的文章数据，front matter 由调用方自行构建
 *
 *  @param url 文章链接
 * @returns Promise<FetchedArticle> 包含 markdown 格式的文章内容
 * @throws 当 URL 无效、获取失败或提取失败时抛出错误
 *
 * @example
 * ```ts
 * const article = await fetchWebArticle('https://example.com/article');
 * console.log(article.title);
 * console.log(article.content); // Markdown 格式  
 * ```
 */

export async function fetchWebArticle(url: string): Promise<FetchedArticle> {
	// 验证 URL 格式
	let host: string;
	try {
		host = new URL(url).host;
	} catch (err) {
		throw new Error(`无法获取网页内容\n链接：${url}\n报错：${(err as Error).message}`, {
			cause: err
		});
	}

	// 暂不支持微信文章
	if (host === 'mp.weixin.qq.com') {
		throw Error('暂不支持微信文章抓取');
	}

	// 通过代理获取 HTML
	let htmlString: string;
	try {
		htmlString = await fetchHtml(url);
	} catch (err) {
		throw new Error(`无法获取网页内容\n链接：${url}\n报错：${(err as Error).message}`, {
			cause: err
		});
	}

	const { extractFromHtml } = await import('@extractus/article-extractor');

	// 提取文章内容
	let article: Awaited<ReturnType<typeof extractFromHtml>> | null;
	try {
		article = await extractFromHtml(htmlString, url);

		if (!article || !article.content) {
			throw Error('文章内容为空');
		}
	} catch (err) {
		throw new Error(`无法提取文章内容\n链接：${url}\n报错：${(err as Error).message}`, {
			cause: err
		});
	}

	// 构建 YAML 格式的 metadata
	const metadata = {
		title: article.title ?? '',
		author: article.author ?? '',
		description: article.description ?? '',
		published: article.published ?? '',
		source: article.source ?? '',
		url
	};

	// 转换为 Markdown 格式
	const markdownText = `${turndownService.turndown(article.content as string)}`;

	console.log(`文章抓取成功：${metadata.title}`);

	return {
		...metadata,
		content: markdownText
	};
}
