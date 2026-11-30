<script lang="ts">
	import ChatMessage from '../../src/lib/components/misc/ChatMessage.svelte';
	let liked = $state(false);
</script>
<ChatMessage author="wheat" avatarSrc="/avatarSrc.png" timestamp="10:44" datetime="2026-11-06T10:44:00Z" text="replaced">
	<p>Custom content</p>
	{#snippet actions()}<button aria-pressed={liked} onclick={() => liked = !liked}>Thanks</button>{/snippet}
</ChatMessage>
