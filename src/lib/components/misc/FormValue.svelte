<script lang="ts">
	let { name, value, disabled, readonly, required, focus }: {
		name?: string;
		value: string;
		disabled?: boolean;
		readonly?: boolean;
		required?: boolean;
		focus: () => void;
	} = $props();
</script>

{#if required && !readonly}
	<input tabindex="-1" aria-hidden="true" {name} {value} {disabled} defaultValue={value} required
		style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none"
		oninvalid={(event) => { event.preventDefault(); focus(); }} />
{:else if name}
	<input type="hidden" {name} {value} {disabled} />
{/if}
