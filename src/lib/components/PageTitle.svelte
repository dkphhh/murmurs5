<script lang="ts">
	import { resolve } from '$app/paths';
	import { CircleChevronDown } from '@lucide/svelte';

	type props = {
		title: string;
		allTags: string[];
	};

	const { title, allTags }: props = $props();
</script>

<div class="flex-center gap-2">
	<h1 class="text-2xl font-bold text-pretty" style="anchor-name:--anchor-1">
		{title}
	</h1>
	<button class="btn h-fit w-fit border-0 btn-ghost p-0" popovertarget="popover-1">
		<CircleChevronDown class="icon-style-sm" />
	</button>
</div>

<div
	class="menu dropdown max-w-64 rounded-box bg-base-100 p-4 shadow-sm lg:max-w-lg"
	popover
	id="popover-1"
	style="position-anchor:--anchor-1"
>
	{#each allTags as t, i (i)}
		<a href={resolve('/tags/[tag]', { tag: t })} class="btn btn-ghost">
			{t}
		</a>
	{/each}
</div>
