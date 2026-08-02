import { postsManager } from '$lib/content/content-reader';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const tags = postsManager.getAllTags().map((t) => ({
		text: t,
		url: `/tags/${t}`
	}));

	return { tags };
};
