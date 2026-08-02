<script lang="ts">
	import './layout.css';
	import Footer from '$lib/components/Footer.svelte';
	import Navigation from '$lib/components/navigation/Navigation.svelte';
	let { children } = $props();
</script>

<div class="flex-center h-full min-h-screen w-full bg-base-200 text-base-content">
	<Navigation />
	<main class="flex h-full w-full flex-1 flex-col items-center justify-center px-4 py-18 lg:px-12">
		{@render children()}
		<Footer />
	</main>
</div>
