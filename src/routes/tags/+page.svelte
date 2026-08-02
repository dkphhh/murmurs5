<script lang="ts">
	import SeoTDK from '$lib/components/SeoTDK.svelte';
	import TagList from '$lib/components/TagList.svelte';
	const { data } = $props();
	const { tags } = $derived(data);
</script>

<SeoTDK title="标签" description="Murmurs 的所有标签" keywords={['标签', '分类', '整理', '归档']} />
<div class="article-container" data-pagefind-ignore="all">
	<h1 class="mb-8 text-2xl font-bold">All Tags</h1>
	<TagList {tags} />
</div>
