// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces

declare global {
	namespace App {
		interface Platform {
			env: Env;
			ctx: ExecutionContext;
			caches: CacheStorage;
			cf?: IncomingRequestCfProperties;
		}

		// interface Error {}
		// interface Locals {}
		interface PageData {
			pageFileNames: string[];
		}
		// interface PageState {}
	}

	type Writing = import('./lib/content/front-matter.ts').Writing;
	type Reading = import('./lib/content/front-matter.ts').Reading;
	type Lifelog = import('./lib/content/front-matter.ts').Lifelog;
	type Tools = import('./lib/content/front-matter.ts').Tools;

	/**
	 * 文章的 frontmatter 元数据。
	 */
	type PostFrontMatter = Writing | Reading | Lifelog | Tools;

	type PostCategory = PostFrontMatter['category'];

	/**
	 * 文章数据
	 */
	type PostEntry = {
		frontMatter: PostFrontMatter;
		/**
		 * 文章内容，已经从 markdown 转化为 html
		 */
		content: string;
		slug: string;
	};

	type Tags = PostFrontMatter['tags'];
}

export {};
