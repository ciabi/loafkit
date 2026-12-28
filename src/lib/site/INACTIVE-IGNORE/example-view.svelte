<script lang="ts">
	import AiConversation from './ai-conversation.svelte';
	import HabitGrid from './habit-grid.svelte';
	import RecipeKitchen from './recipe-kitchen.svelte';
	import StudioShop from './studio-shop.svelte';
	import TeamChat from './team-chat.svelte';
	import ProjectCollection from './project-collection.svelte';
	let { example }: { example: string } = $props();
</script>
{#if example === 'conversation'}<AiConversation />
{:else if example === 'habits'}<HabitGrid />
{:else if example === 'recipes'}<RecipeKitchen />
{:else if example === 'shop'}<StudioShop />
{:else if example === 'chat'}<TeamChat />
{:else if example === 'collection'}<ProjectCollection />{/if}
