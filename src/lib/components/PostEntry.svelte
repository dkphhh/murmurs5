<script lang="ts">
	import { resolve } from '$app/paths';
	import { isThisDateTime } from '../utils/datetime-tools.ts';
	import PostAuthor from './PostAuthor.svelte';
	import PostDatetime from './PostDatetime.svelte';

	type Props = {
		post: PostEntry;
	};

	const { post }: Props = $props();

	const {
		frontMatter: { title },
		content
	} = $derived(post);

	const getDatetimeInfo = () => {
		if (post.frontMatter.category === 'reading') {
			if (post.frontMatter.published) {
				return { label: 'Published@ ', date: post.frontMatter.published };
			}
			return { label: 'Saved@ ', date: post.frontMatter.saved };
		}
		return { label: 'Created@ ', date: post.frontMatter.created };
	};

	const { label, date } = getDatetimeInfo();
</script>

<div class="w-full max-w-full border-b border-b-base-content/5 last:border-b-0">
	<div class="card relative">
		<div class="card-body cursor-pointer py-8 lg:px-12">
			<div class="block pb-4">
				<PostAuthor frontMatter={post.frontMatter} />
				<PostDatetime frontMatter={post.frontMatter} />
			</div>
			{#if isThisDateTime(title)}
				<h2 hidden>{`Dkphhh's Murmur` + label + date}</h2>
			{:else}
				<h2 class="card-title text-pretty">{title}</h2>
			{/if}
			<article class="article-render line-clamp-6">
				{@html content}
			</article>
			<a
				href={resolve('/[slug]', {
					slug: post.slug
				})}
				class="absolute inset-0"
			>
				<span class="sr-only">阅读关于 {title} 的文章</span>
			</a>
		</div>
	</div>
</div>
