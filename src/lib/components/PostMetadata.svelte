<script lang="ts">
	import { isThisDateTime, formatDatetimeToText } from '../utils/datetime-tools';
	import PostAuthor from './PostAuthor.svelte';
	import PostDatetime from './PostDatetime.svelte';

	interface Props {
		frontMatter: PostFrontMatter;
	}
	const { frontMatter }: Props = $props();
	const datetime = $derived(
		frontMatter.category === 'reading' && frontMatter.published
			? frontMatter.published
			: frontMatter.category === 'reading'
				? frontMatter.saved
				: frontMatter.created
	);
</script>

<div class="flex-col-center w-full gap-4">
	<!-- 标题 -->
	{#if isThisDateTime(frontMatter.title)}
		<h1 hidden data-pagefind-meta="title">
			{formatDatetimeToText(datetime)}
		</h1>
	{:else}
		<h1
			data-pagefind-meta="title"
			data-pagefind-body
			class="flex-center w-full text-center text-lg font-medium text-pretty lg:text-2xl"
		>
			{frontMatter.title}
		</h1>
	{/if}
	<div class="text-sm">
		<!-- 作者 -->
		<PostAuthor {frontMatter} />
		<!-- 时间 -->
		<PostDatetime {frontMatter} />
	</div>
</div>
