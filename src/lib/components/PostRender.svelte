<script lang="ts">
	import PostMetadata from './PostMetadata.svelte';

	type Props = {
		post: PostEntry;
	};

	const { post }: Props = $props();
	const { frontMatter, content } = $derived(post);
</script>

<div class="article-container">
	<PostMetadata {frontMatter} />
	<article class="article-render" data-pagefind-body data-pagefind-meta="url:/{post.slug}">
		{@html content}
	</article>
</div>
