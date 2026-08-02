<script lang="ts">
	import { resolve } from '$app/paths';

	interface Props {
		frontMatter: PostFrontMatter;
	}

	const { frontMatter }: Props = $props();
</script>

<span class="text-sm">
	{#if frontMatter.category === 'reading' && frontMatter.source}
		<a
			class="link"
			href={frontMatter.source.url}
			target="_blank"
			rel="noopener noreferrer external"
		>
			{frontMatter.author || '来源'}
		</a>
	{:else if frontMatter.author?.toLocaleLowerCase() === 'dkphhh'}
		<a class="link" href={resolve('/')}> Dkphhh </a>
	{:else}
		{frontMatter.author}
	{/if}
</span>
