import { isHttpError } from '@sveltejs/kit';
import { readdir } from 'node:fs/promises';
import path from 'node:path';

/**
 * 统一处理 error 对象，确保返回一个 Error 实例
 */
export function toError(error: unknown): Error {
	if (isHttpError(error)) {
		return new Error(error.body.message);
	}
	if (error instanceof Error) {
		return error;
	}

	if (typeof error === 'string') {
		return new Error(error);
	}

	try {
		return new Error(JSON.stringify(error));
	} catch {
		return new Error('未知错误');
	}
}

export const arrayFromN = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

/**
 * 递归读取目录下所有文件的绝对路径
 */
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
