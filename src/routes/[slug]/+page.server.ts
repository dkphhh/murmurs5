import { postsManager, allPageFileNames, getPageByName } from '$lib/content/content-reader';
import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import type { EntryGenerator } from './$types';

export const entries: EntryGenerator = () => {
	const postEntries = postsManager.getAllPosts().map((p) => ({ slug: p.slug }));
	const pageEntries = allPageFileNames.map((name) => ({ slug: name }));
	return [...postEntries, ...pageEntries];
};

export const load: PageServerLoad = async ({ params }) => {
	const post = postsManager.getPostBySlug(params.slug);
	if (post) {
		return { post };
	}

	const page = await getPageByName(params.slug);
	if (page) {
		return { post: page };
	}

	return error(404, {
		message: '未找到页面'
	});
};
