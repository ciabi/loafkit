<script lang="ts">
	import AiConversation from './ai-conversation.svelte';
	import MediaDownloader from './media-downloader.svelte';
	import EventForm from './plan-an-event.svelte';
	import HabitGrid from './habit-grid.svelte';
	import RecipeKitchen from './recipe-kitchen.svelte';
	import StudioShop from './studio-shop.svelte';
	import TeamChat from './team-chat.svelte';
	import AnimeManga from './animemanga.svelte';
	import BookTracker from './book-tracker.svelte';
	import ProjectCollection from './project-collection.svelte';
	let { example }: { example: string } = $props();
</script>

{#if example === 'conversation'}<AiConversation />
{:else if example === 'downloader'}<MediaDownloader />
{:else if example === 'tasks'}<EventForm />
{:else if example === 'habits'}<HabitGrid />
{:else if example === 'recipes'}<RecipeKitchen />
{:else if example === 'shop'}<StudioShop />
{:else if example === 'chat'}<TeamChat />
{:else if example === 'media'}<AnimeManga />
{:else if example === 'books'}<BookTracker />
{:else if example === 'collection'}<ProjectCollection />
{:else}{/if}
