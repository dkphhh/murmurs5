<script lang="ts">
	import { formatDatetimeToText } from '../utils/datetime-tools';

	interface Props {
		frontMatter: PostFrontMatter;
	}

	const { frontMatter }: Props = $props();

	const getDatetimeInfo = () => {
		if (frontMatter.category === 'reading') {
			if (frontMatter.published) {
				return { label: 'Published@ ', date: frontMatter.published };
			}
			return { label: 'Saved@ ', date: frontMatter.saved };
		}
		return { label: 'Created@ ', date: frontMatter.created };
	};

	const { label, date } = getDatetimeInfo();
</script>

<span class="text-sm">
	<span>{label}</span>
	<time>{formatDatetimeToText(date)}</time>
</span>
