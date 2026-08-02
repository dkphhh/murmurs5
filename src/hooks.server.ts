import type { HandleServerError } from '@sveltejs/kit';

export const handleError: HandleServerError = async ({ error }) => {
  const e = error as Error;
  console.error(`报错：${e.message}`);

  return {
    message: 'Whoops! An unexpected error occur.'
  };
};




