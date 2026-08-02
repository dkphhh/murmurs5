import { postsManager } from '$lib/content/content-reader';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { EntryGenerator } from './$types';
import { PostCategories } from '$lib/content/front-matter';
import { arrayFromN } from '$lib/utils/function';

/**
 * 生成当前动态路由
 * @returns
 */
export const entries: EntryGenerator = () => {
	const result: { category: PostCategory; pageIndex: string }[] = [];
	PostCategories.forEach((c) => {
		const { totalPage } = postsManager.getPostsByCategory(c);
		const pageIndexArray = arrayFromN(totalPage);
		pageIndexArray.forEach((i) => result.push({ category: c, pageIndex: String(i) }));
	});
	return result;
};

export const load: PageServerLoad = ({ params }) => {
	const category = params.category;
	const currentPage = params.pageIndex ? params.pageIndex : '1';
	const { posts, totalPage } = postsManager.getPostsByCategory(category, Number(currentPage));
	const allTags = postsManager.getAllTags();
	if (posts.length === 0) {
		return error(404, { message: 'Not Found' });
	}

	return { posts, currentPage, totalPage, category, allTags };
};
