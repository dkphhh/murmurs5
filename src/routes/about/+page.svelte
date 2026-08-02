<script lang="ts">
	import PostRender from '$lib/components/PostRender.svelte';
	const { data } = $props();
</script>

<PostRender post={data.post} />
