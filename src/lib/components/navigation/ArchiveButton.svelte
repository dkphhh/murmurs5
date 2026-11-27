<script lang="ts">
	import { resolve } from '$app/paths';
	import { Inbox, StickyNote, Bookmark, Hammer } from '@lucide/svelte';
</script>

<div class="dropdown-down dropdown dropdown-top lg:dropdown-bottom">
	<button tabindex="0" class="navigation-item" title="归档与收藏">
		<h2 hidden>Dkphhh's Murmurs 的归档与收藏</h2>
		<Inbox class="icon-style" />
	</button>
	<button
		tabindex="0"
		class="dropdown-content menu z-30 items-start rounded-box bg-base-100 p-2 shadow-xl"
	>
		<a
			class="navigation-item gap-2"
			href={resolve('/[category=category]', {
				category: 'writing'
			})}
			title="Murmurs Archive"
		>
			<StickyNote class="icon-style-sm" />
			<span class="navigation-text"><h3>All Murmurs</h3> </span>
		</a>

		<a
			class="btn gap-2 btn-ghost"
			href={resolve('/[category=category]', {
				category: 'reading'
			})}
			title="Dkphhh's Bookmark"
		>
			<Bookmark class="icon-style-sm" />
			<span class="navigation-text"><h3>All Bookmarks</h3></span>
		</a>

		<a
			href={resolve('/[category=category]', {
				category: 'tools'
			})}
			class="btn gap-2 btn-ghost"
			title="由 Dkphhh 创作的工具"
		>
			<Hammer class="icon-style-sm" />
			<span class="navigation-text"><h3>Tools by Dkphhh</h3></span></a
		>
	</button>
</div>
