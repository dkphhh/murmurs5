<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Ellipsis, EllipsisVertical } from '@lucide/svelte';

	const pages: string[] = $derived(page.data.pageFileNames ?? []);
</script>

<div class="dropdown-down dropdown dropdown-top lg:dropdown-bottom">
	<button tabindex="0" class="navigation-item" title="其他页面">
		<h2 hidden>Dkphhh's Murmurs 的其他页面</h2>
		<Ellipsis class="icon-style hidden lg:block" />
		<EllipsisVertical class="icon-style lg:hidden" />
	</button>
	<button
		tabindex="0"
		class="menu dropdown-content z-30 items-start rounded-box bg-base-100 p-2 shadow-xl"
	>
		{#each pages as f (f)}
			<a href={resolve('/[slug]', { slug: f })} class="navigation-text-button" title={f}
				><h3>{f}</h3></a
			>
		{/each}
		<a href={resolve('/tags')} class="navigation-text-button" title="内容标签"><h3>Tags</h3></a>
	</button>
</div>
