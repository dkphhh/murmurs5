<script lang="ts">
	import { resolve } from '$app/paths';

	type Props = {
		currentPage: number;
		lastPage: number;
	} & ({ pathName: PostCategory } | { pathName: 'tags'; slug: string });

	const props: Props = $props();

	/**
	 * 根据当前页码和需要展示的 murmurs 总数，返回需要展示的页码列表
	 * 如果不提供 murmurs 总数，就按数据库中需要展示的 murmurs 总数计算
	 *
	 * @export
	 * @param {number} currentPage 当前页码
	 * @param {number} lastPage 总页码数
	 * @return {*}  {(number | "……")[]} 需要展示的页码列表
	 */
	function displayPageNum(currentPage: number, lastPage: number): (number | '……')[] {
		const pageNumList: (number | '……')[] = [];

		if (lastPage <= 7) {
			for (let i = 1; i <= lastPage; i++) {
				pageNumList.push(i);
			}
		} else if (currentPage <= 3) {
			return [1, 2, 3, 4, 5, '……', lastPage];
		} else if (currentPage >= lastPage - 2) {
			return [1, '……', lastPage - 4, lastPage - 3, lastPage - 2, lastPage - 1, lastPage];
		} else {
			return [1, '……', currentPage - 1, currentPage, currentPage + 1, '……', lastPage];
		}

		return pageNumList;
	}

	const pageNumList = $derived(displayPageNum(props.currentPage, props.lastPage));
</script>

<div class="join">
	{#each pageNumList as p, i (i)}
		{#if p === '……'}
			<button disabled class="btn btn-disabled join-item"> ... </button>
		{:else if p === props.currentPage}
			<button class="btn join-item btn-primary" disabled>
				{p}
			</button>
		{:else}
			{#if props.pathName === 'tags'}
				<a
					class="btn join-item"
					href={resolve('/tags/[tag]/[...pageIndex]', {
						tag: props.slug,
						pageIndex: p.toString()
					})}
				>
					{p}
				</a>
			{:else}
				<a
					class="btn join-item"
					href={resolve('/[category=category]/[...pageIndex]', {
						category: props.pathName,
						pageIndex: p.toString()
					})}
				>
					{p}
				</a>
			{/if}
		{/if}
	{/each}
</div>
