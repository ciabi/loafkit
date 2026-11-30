<script lang="ts">
	import artwork from '$lib/assets/emotions/confused.png';
	let { style = '', class: className = '' } = $props();
</script>

<img src={artwork} alt="" {style} class={className} />
