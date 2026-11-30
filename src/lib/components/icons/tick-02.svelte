<script lang="ts">
	import type { SVGAttributes } from 'svelte/elements';

	let { width = '1em', height = '1em', ...props }: SVGAttributes<SVGSVGElement> = $props();
</script>

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {width} {height} aria-hidden="true" focusable="false" {...props}>
<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m5 14l3.5 3.5L19 6.5"/>
</svg>
