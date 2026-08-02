import { isHttpError } from '@sveltejs/kit';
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
