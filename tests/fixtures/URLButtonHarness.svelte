<script lang="ts">
	import URLButton from '../../src/lib/components/inputs-and-buttons/URLButton.svelte';
	let href = $state('https://first.example/page');
</script>

<button onclick={() => (href = 'https://second.example/page')}>Change URL</button>
<URLButton {href} displayUrl="example.com" label="Example" />
