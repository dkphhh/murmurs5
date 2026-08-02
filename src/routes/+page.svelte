<script lang="ts">
	import { resolve } from '$app/paths';
	import PostEntry from '$lib/components/PostEntry.svelte';
	import SeoTDK from '$lib/components/SeoTDK.svelte';
	const { data } = $props();
	const { posts } = $derived(data.posts);
</script>

<SeoTDK />

<div class="flex-col-center h-full gap-8">
	<h1 hidden>Dkphhh's Murmurs</h1>
	<div class="article-list-container">
		{#each posts as p, i (i)}
			<PostEntry post={p} />
		{/each}
		<div class="flex-center w-full pt-2 pb-4">
			<a
				class="btn w-fit btn-ghost px-4 py-8 text-xl font-light tracking-wide italic"
				href={resolve('/[category=category]/[...pageIndex]', {
					category: 'writing',
					pageIndex: '2'
				})}>Read More……</a
			>
		</div>
	</div>
</div>
