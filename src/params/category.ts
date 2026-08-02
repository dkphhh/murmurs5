import type { ParamMatcher } from '@sveltejs/kit';
import { PostCategories } from '$lib/content/front-matter';
export const match = ((param: string): param is PostCategory => {
	return PostCategories.includes(param as PostCategory);
}) satisfies ParamMatcher;
