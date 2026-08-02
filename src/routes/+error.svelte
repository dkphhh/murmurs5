<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
</script>

<div class="flex-col-center h-full gap-8">
	<h1 class="text-5xl font-bold">{page.status}</h1>
	<p class="text-xl italic">{page.error?.message}</p>
	<a href={resolve('/')} class="btn btn-lg">返回主页 / Go to Home</a>
</div>
