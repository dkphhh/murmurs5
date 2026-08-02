<script lang="ts">
	import Title from './Title.svelte';
	import ArchiveButton from './ArchiveButton.svelte';
	import Ellipsis from './Ellipsis.svelte';
	import ColorModeButton from './ColorModeButton.svelte';
	import SearchButton from './SearchButton.svelte';
</script>

<nav
	class="fixed bottom-4 left-1/2 z-10 flex h-fit -translate-x-1/2 items-center justify-between gap-1 rounded-2xl glass px-4 py-2 shadow-2xl md:min-w-160 lg:top-4 lg:min-w-200 lg:gap-4"
>
	<Title />
	<ArchiveButton />
	<Ellipsis />
	<ColorModeButton />
	<SearchButton />
</nav>
