import { postsManager } from '$lib/content/content-reader';
import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { arrayFromN } from '$lib/utils/function';
import type { EntryGenerator } from './$types';
/**
 * 生成当前动态路由
 * @returns
 */
export const entries: EntryGenerator = () => {
	const result: ReturnType<EntryGenerator> = [];
	const allTags = postsManager.getAllTags();
	allTags.forEach((t) => {
		const { totalPage } = postsManager.getPostsByTag(t);
		const pageIndexArray = arrayFromN(totalPage);
		pageIndexArray.forEach((i) => {
			result.push({
				tag: t,
				pageIndex: String(i)
			});
		});
	});

	return result;
};

export const load: PageServerLoad = ({ params }) => {
	const currentPage = params.pageIndex ? params.pageIndex : '1';
	const { posts, totalPage } = postsManager.getPostsByTag(params.tag, Number(currentPage));
	if (posts.length === 0) {
		return error(404, {
			message: 'Not Found'
		});
	}
	return {
		posts,
		currentPage,
		totalPage,
		tag: params.tag
	};
};
