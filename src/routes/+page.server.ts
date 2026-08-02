import { postsManager } from '$lib/content/content-reader';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const posts = postsManager.getPostsByCategory('writing', 1);
	return { posts };
};
