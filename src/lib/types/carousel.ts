import type { Snippet } from 'svelte';

export type CarouselItemType = { imageSrc?: string } & (
	| { title: string; description: string; children?: undefined }
	| { title?: string; description?: string; children: Snippet<[active: boolean]> }
);
