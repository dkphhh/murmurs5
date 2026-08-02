<script lang="ts">
	import { resolve } from '$app/paths';
	import { Ellipsis, EllipsisVertical } from '@lucide/svelte';
</script>

<div class="dropdown-down dropdown dropdown-top lg:dropdown-bottom">
	<button tabindex="0" class="navigation-item" title="其他页面">
		<h2 hidden>Dkphhh's Murmurs 的其他页面</h2>
		<Ellipsis class="icon-style hidden lg:block" />
		<EllipsisVertical class="icon-style lg:hidden" />
	</button>
	<button
		tabindex="0"
		class="menu dropdown-content z-30 items-start rounded-box bg-base-100 p-2 shadow-xl"
	>
		<a href={resolve('/about')} class="navigation-text-button" title="关于我"><h3>About Me</h3></a>
		<a href={resolve('/tags')} class="navigation-text-button" title="内容标签"><h3>Tags</h3></a>
	</button>
</div>
