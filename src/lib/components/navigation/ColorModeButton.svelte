<script lang="ts">
	import { onMount } from 'svelte';
	import { Moon, Sun } from '@lucide/svelte';
	let themeToggle: HTMLInputElement | null = $state(null);
	/**
	 * 设置并应用主题。
	 * @param {'light' | 'dark' | 'system'} theme - 要应用的主题。
	 */
	function setTheme(theme: 'light' | 'dark' | 'system') {
		let themeToApply = theme;
		// 如果是 system，则根据系统偏好设置
		if (theme === 'system') {
			themeToApply = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
		}

		// 设置 data-theme 属性以应用样式
		document.documentElement.setAttribute('data-theme', themeToApply);
		// 保存用户的选择 (light, dark, or system)
		localStorage.setItem('theme', theme);

		// 同步 checkbox 的状态

		if (themeToggle) {
			themeToggle.checked = themeToApply === 'dark';
		}
	}

	onMount(() => {
		// 主题已经在 app.html 中初始化，这里只需要同步 UI 状态
		const currentTheme = document.documentElement.getAttribute('data-theme');
		if (themeToggle) {
			themeToggle.checked = currentTheme === 'dark';
		}

		// 监听系统主题变化（当用户选择 system 模式时）
		const savedTheme = localStorage.getItem('theme');
		if (savedTheme === 'system') {
			const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
			const handleChange = () => {
				setTheme('system');
			};
			mediaQuery.addEventListener('change', handleChange);

			return () => {
				mediaQuery.removeEventListener('change', handleChange);
			};
		}
	});
</script>

<svelte:head>
	<script>
		// 防止暗黑模式闪烁（FOUC）
		// 此脚本必须在页面渲染前同步执行
		// 使用 IIFE 立即执行函数，避免污染全局作用域
		(function () {
			try {
				// 从 localStorage 获取保存的主题设置
				const savedTheme = localStorage.getItem('theme') || 'system';
				let themeToApply = savedTheme;

				// 如果设置为 system，则根据系统偏好判断
				if (savedTheme === 'system') {
					themeToApply = window.matchMedia('(prefers-color-scheme: dark)').matches
						? 'dark'
						: 'light';
				}

				// 立即设置 data-theme 属性
				document.documentElement.setAttribute('data-theme', themeToApply);
			} catch {
				// 如果出错，使用默认的 light 主题
			}
		})();
	</script>
</svelte:head>

<label class="navigation-item swap swap-rotate" aria-label="切换明暗模式" title="切换明暗模式">
	<!-- this hidden checkbox controls the state -->
	<input
		bind:this={themeToggle}
		type="checkbox"
		class="hidden"
		onchange={() => {
			if (!themeToggle) return;
			const isChecked = themeToggle.checked;
			setTheme(isChecked ? 'dark' : 'light');
		}}
	/>

	<Sun class="icon-style h-7 w-7 swap-off lg:h-9 lg:w-9" />
	<Moon class="icon-style swap-on" />
</label>
