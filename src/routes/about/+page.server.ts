import { processPostFile } from '$lib/content/content-reader';
import type { PageServerLoad } from './$types';
import { ABOUT_PATH } from '$env/static/private';
export const load: PageServerLoad = async () => {
	const post = await processPostFile(ABOUT_PATH);
	return { post };
};
