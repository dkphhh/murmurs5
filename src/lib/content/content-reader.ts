import { readFile } from 'node:fs/promises';
import { getAllFiles } from '$lib/utils/function';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { Marked, type MarkedExtension } from 'marked';
import { toError } from '$lib/utils/function';
import { MURMURS_PATH, PAGE_SIZE, MURMURS_DEV_PATH, PAGE_PATH } from '$env/static/private';
import { splitFrontMatterAndContent } from '$lib/content/front-matter';
import wikirefsExtension from 'marked-wikirefs';
import { dev } from '$app/env';

const marked = new Marked().use(
	wikirefsExtension({
		resolveHtmlHref: (fname) => `/${fname}`,
		resolveHtmlText: (f) => f
	}) as MarkedExtension<string, string>
);

/**
 * 对博客文章按时间戳进行降序排序
 *
 * @param posts - 博客文章
 * @returns 重新排序后的博客文章数组。
 *
 */
export function sortPost(posts: PostEntry[], order: 'asc' | 'desc') {
	return posts.sort((a, b) => {
		const aDT =
			a.frontMatter.category === 'reading'
				? a.frontMatter.published || a.frontMatter.saved
				: a.frontMatter.created;
		const bDT =
			b.frontMatter.category === 'reading'
				? b.frontMatter.published || b.frontMatter.saved
				: b.frontMatter.created;
		if (order === 'desc') {
			return bDT.valueOf() - aDT.valueOf();
		} else {
			return aDT.valueOf() - bDT.valueOf();
		}
	});
}

/**
 * 将路径指向的 markdown 文件转化为文章数据
 * @param filePath
 * @returns 文章数据
 */
export async function processPostFile(filePath: string) {
	const fileContent = await readFile(filePath, 'utf-8');
	if (!fileContent.trim()) {
		throw new Error(`发现空文件：${filePath}`);
	}
	const { frontMatter, content } = splitFrontMatterAndContent(fileContent);

	// 丢弃非公开文章
	const html = await marked.parse(content);
	const slug = path.parse(filePath).name;
	const postEntry: PostEntry = {
		slug,
		frontMatter,
		content: html
	};

	return postEntry;
}

/**
 * 创建一个文章管理类，用于生成一个单例，管理文章
 */
class PostsManager {
	private allPosts: PostEntry[] = [];
	private allTags: string[] = [];
	private isInit: boolean = false;

	/**
	 * 初始化这个单例，读取本地所有的公开文章
	 * 对本地所有文章内容进行解析，将解析后的文章数据加入到 allPosts 容器内
	 * @param category 目录文件名
	 * @returns 解析后的文章数据，包括 slug、frontMatter 和正文内容字符串（content）
	 */
	async init() {
		const murmursDirPath = dev ? MURMURS_DEV_PATH : MURMURS_PATH;

		if (!murmursDirPath) {
			throw new Error('Murmurs 目录环境变量未设置');
		}

		// 读取本地所有的公开文章
		const allEntries = await readdir(murmursDirPath, { recursive: true });
		const allFiles = allEntries.filter((p) => path.extname(p) === '.md');
		const allPosts: PostEntry[] = [];
		const tasks = allFiles.map(async (p) => {
			try {
				const postEntry: PostEntry = await processPostFile(path.join(murmursDirPath, p)); // 将文章数据加入到文章容器
				if (!postEntry.frontMatter.public) return;
				allPosts.push(postEntry);
				console.log(`完成文章处理：${postEntry.frontMatter.title}`);
			} catch (error) {
				const e = toError(error);
				console.error(`处理文章${path.basename(p)}是遇到报错：${e.message}`);
				throw e;
			}
		});

		await Promise.all(tasks);

		// 将所有文章，按时间倒序排序
		this.allPosts = sortPost(allPosts, 'desc');
		// 将所有公开文章的标签，加入相应容器
		this.allTags = [
			...new Set(
				this.allPosts
					.map((p) => (p.frontMatter.tags || []).map((t) => t.trim().toLowerCase()))
					.flat()
			)
		];

		this.isInit = true;
	}

	/**
	 * 获取所有公开文章
	 * 文章已经按时间倒序排序
	 * @returns 所有公开文章的数据
	 */
	getAllPosts() {
		return this.allPosts;
	}

	/**
	 * 获取所有公开文章的标签
	 * @returns 获取所有公开文章的标签
	 */
	getAllTags() {
		return this.allTags;
	}

	/**
	 * 根据文章分类，筛选文章
	 * 文章按时间倒序排序
	 * @param category 文章分类
	 * @param pageIndex 页码，从 1 开始，如果没有，返回所有文章
	 * @returns 筛选出的文章列表和当前类目下的文章总数
	 */
	getPostsByCategory(category: PostCategory, pageIndex?: number) {
		if (!this.isInit) throw new Error('本地文章数据尚未初始化');
		const posts = this.allPosts.filter((p) => p.frontMatter.category === category);
		const pageSize = Number(PAGE_SIZE);
		const totalPage = Math.ceil(posts.length / pageSize);
		if (pageIndex) {
			const index = Math.max(1, pageIndex);
			return {
				posts: posts.slice((index - 1) * pageSize, index * pageSize),
				totalPage
			};
		} else {
			return {
				posts,
				totalPage
			};
		}
	}

	/**
	 * 根据标签，筛选公开文章
	 * @param tag 标签字符串
	 * @param pageIndex 页码，从 1 开始，如果没有，返回所有文章
	 * @returns 筛选出的文章列表和当前类目下的文章总数
	 */
	getPostsByTag(tag: string, pageIndex?: number) {
		if (!this.isInit) throw new Error('本地文章数据尚未初始化');
		const posts = this.allPosts.filter((p) =>
			p.frontMatter.tags?.map((t) => t.trim().toLowerCase())?.includes(tag.trim().toLowerCase())
		);
		const pageSize = Number(PAGE_SIZE);
		const totalPage = Math.ceil(posts.length / pageSize);
		if (pageIndex) {
			const index = Math.max(1, pageIndex);
			return {
				posts: posts.slice((index - 1) * pageSize, index * pageSize),
				totalPage
			};
		} else {
			return {
				posts,
				totalPage
			};
		}
	}
	/**
	 * 根据 slug 找到特定文章
	 * @param slug
	 * @returns 特定文章，如果没有返回 undefined
	 */
	getPostBySlug(slug: string) {
		return this.allPosts.find((p) => p.slug === slug);
	}
}

/**
 * 用于管理本地公开文章的单例
 */
const postsManager = new PostsManager();

// 初始化单例
await postsManager.init();

async function getAllPageNames() {
	const pagePaths = await getAllFiles(PAGE_PATH);
	const pageNames = pagePaths.map((p) => path.parse(p).name);
	return pageNames;
}

const allPageFileNames = await getAllPageNames();

export async function getPageByName(name: string) {
	if (!allPageFileNames.includes(name)) {
		return undefined;
	}
	return await processPostFile(path.join(PAGE_PATH, `${name}.md`));
}

export { postsManager, allPageFileNames };
