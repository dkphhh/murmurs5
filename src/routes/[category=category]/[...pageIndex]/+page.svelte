<script lang="ts">
	import PostEntry from '$lib/components/PostEntry.svelte';
	import SeoTDK from '$lib/components/SeoTDK.svelte';
	import PageTitle from '$lib/components/PageTitle.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	const { data } = $props();
	const { posts, totalPage, currentPage, allTags } = $derived(data);
	const { category } = $derived(data);
</script>

<SeoTDK />

<div class="flex-col-center h-full gap-8" data-pagefind-ignore="all">
	<PageTitle title="All Murmurs" {allTags} />
	<div class="article-list-container">
		{#each posts as p, i (i)}
			<PostEntry post={p} />
		{/each}
	</div>
	<Pagination currentPage={Number(currentPage)} lastPage={totalPage} pathName={category} />
</div>
