import path from 'node:path';
import { readdir } from 'node:fs/promises';

export async function getAllFiles(dirPath: string): Promise<string[]> {
	const entries = await readdir(dirPath, {
		recursive: false,
		withFileTypes: true
	});

	return entries
		.filter((entry) => entry.isFile())
		.filter((entry) => path.extname(entry.name) === '.md')
		.map((entry) => path.join(entry.parentPath, entry.name));
}

const entries = await getAllFiles('/Users/dkphhh/notebook/docs/pages');
console.log(entries);
