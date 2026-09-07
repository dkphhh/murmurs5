import { allPageFileNames } from '$lib/content/content-reader';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = () => {
	return {
		pageFileNames: allPageFileNames
	};
};
