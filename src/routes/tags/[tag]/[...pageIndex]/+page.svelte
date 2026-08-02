<script lang="ts">
	import SeoTDK from '$lib/components/SeoTDK.svelte';
	import PostEntry from '$lib/components/PostEntry.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import type { PageProps } from './$types';
	const { data }: PageProps = $props();
	const { posts, totalPage, tag, currentPage } = $derived(data);
</script>

<SeoTDK />
<div class="flex-col-center h-full gap-8" data-pagefind-ignore="all">
	<h1 class="text-2xl font-bold">Tag: {tag}</h1>
	<div class="article-list-container">
		{#each posts as p, i (i)}
			<PostEntry post={p} />
		{/each}
	</div>
	<Pagination currentPage={Number(currentPage)} lastPage={totalPage} pathName="tags" slug={tag} />
</div>
