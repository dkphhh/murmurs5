import { postsManager } from '$lib/content/content-reader';
import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import type { EntryGenerator } from './$types';

export const entries: EntryGenerator = () => {
	const e = postsManager.getAllPosts();
	return e.map((p) => ({
		slug: p.slug
	}));
};
export const load: PageServerLoad = ({ params }) => {
	const post = postsManager.getPostBySlug(params.slug);
	if (!post) {
		return error(404, {
			message: '未找到页面'
		});
	}
	return { post };
};
