<script lang="ts">
	import AiConversation from './ai-conversation.svelte';
	import MediaDownloader from './media-downloader.svelte';
	import TaskBoard from './task-board.svelte';
	import HabitGrid from './habit-grid.svelte';
	import RecipeKitchen from './recipe-kitchen.svelte';
	import StudioShop from './studio-shop.svelte';
	import TeamChat from './team-chat.svelte';
	import MediaBrowser from './media-browser.svelte';
	import BookTracker from './book-tracker.svelte';
	import ReadingRoom from './reading-room.svelte';
	import AccountSettings from './account-settings.svelte';
	import ProjectCollection from './project-collection.svelte';
	let { example }: { example: string } = $props();
</script>

{#if example === 'conversation'}<AiConversation />
{:else if example === 'downloader'}<MediaDownloader />
{:else if example === 'tasks'}<TaskBoard />
{:else if example === 'habits'}<HabitGrid />
{:else if example === 'recipes'}<RecipeKitchen />
{:else if example === 'shop'}<StudioShop />
{:else if example === 'chat'}<TeamChat />
{:else if example === 'media'}<MediaBrowser />
{:else if example === 'books'}<BookTracker />
{:else if example === 'settings'}<AccountSettings />
{:else if example === 'collection'}<ProjectCollection />
{:else}<ReadingRoom />{/if}
