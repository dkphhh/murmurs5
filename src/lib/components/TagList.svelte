<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const {
		tags
	}: {
		tags: {
			text: string;
			url: string;
		}[];
	} = $props();

	function isTagPage() {
		const url = page.url.pathname.split('/');
		return url.includes('tags');
	}
</script>

<ul class="menu menu-horizontal rounded-box">
	{#each tags as t, i (i)}
		<li>
			<a
				class=""
				href={resolve('/tags/[tag]', {
					tag: t.text
				})}
			>
				{t.text || ''}
			</a>
		</li>
	{/each}
	<li id="all-tags-link" class={{ hidden: isTagPage() }}>
		<a href={resolve('/tags')}> 所有标签… </a>
	</li>
</ul>
