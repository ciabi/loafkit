<script>
	import GithubIcon from '@iconify-svelte/hugeicons/github';
	let { style = '' } = $props();
</script>

<span role="img" aria-label="GitHub" {style}>
	<GithubIcon aria-hidden="true" width="20" height="20" />
</span>
