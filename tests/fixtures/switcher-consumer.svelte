<script lang="ts">
	import Switcher from '../../src/lib/components/inputs-and-buttons/Switcher.svelte';

	let selected = $state(0);
	let legacyActive = $state(false);
</script>

<Switcher>
	<button class:active={legacyActive}>legacy active</button>
	<button class:loaf-active={selected === 0} onclick={() => (selected = 0)}>first</button>
	<button class:loaf-active={selected === 1} onclick={() => (selected = 1)}>second</button>
</Switcher>
