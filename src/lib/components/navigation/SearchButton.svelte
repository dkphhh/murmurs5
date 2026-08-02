<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import type { PagefindModal } from '@pagefind/component-ui';
	import { onMount } from 'svelte';

	// 由于搜索组建一直存在，当用户点击搜索结果跳转时，搜索结果 modal 不会自动关闭，所以需要设置一个监听事件。
	let modalEl: PagefindModal;
	afterNavigate(() => {
		modalEl?.close();
	});

	onMount(async () => {
		await import('@pagefind/component-ui');
		// @ts-expect-error 引入 css 模块会报
		await import('@pagefind/component-ui/css');
	});
</script>

<div>
	<div class="hidden items-center justify-center lg:flex">
		<pagefind-modal-trigger placeholder="搜索 Dkphhh's Murmurs"></pagefind-modal-trigger>
	</div>
	<div class="flex items-center justify-center lg:hidden">
		<pagefind-modal-trigger compact></pagefind-modal-trigger>
	</div>
	<pagefind-modal bind:this={modalEl} reset-on-close></pagefind-modal>
</div>

<style>
	/* 修改 pagefind 搜索框 */
	html:root {
		--pf-background: var(--color-base-100);
		--pf-text: var(--color-base-content);
		--pf-text-secondary: var(--color-base-content);
		--pf-text-muted: color-mix(in oklab, var(--color-base-content) 55%, var(--color-base-100));
		--pf-border: var(--color-base-300);
		--pf-border-focus: var(--color-neutral);
		--pf-hover: var(--color-base-200);
		--pf-skeleton: var(--color-base-200);
		--pf-skeleton-shine: var(--color-base-100);
		--pf-mark: var(--color-neutral);
		--pf-outline-focus: var(--color-neutral);
		--pf-error-bg: color-mix(in oklab, var(--color-error) 10%, var(--color-base-100));
		--pf-error-border: var(--color-error);
		--pf-error-text: var(--color-error);
		--pf-error-text-secondary: var(--color-error);
		--pf-scroll-shadow: color-mix(in oklab, var(--color-neutral) 10%, transparent);
		--pf-border-radius: 8px;
		--pf-modal-max-width: 680px;
	}
	:global(pagefind-modal-trigger) {
		--pf-input-height: 34px;
		--pf-input-font-size: 14px;
	}
	@media (min-width: 1024px) {
		:global(pagefind-modal-trigger) {
			--pf-input-height: 36px;
			--pf-input-font-size: 16px;
		}
	}
</style>
