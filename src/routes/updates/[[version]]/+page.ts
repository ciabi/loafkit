import { error } from '@sveltejs/kit';
import type { Component } from 'svelte';
import type { PageLoad } from './$types';

const releaseFiles = import.meta.glob<{
	default: Component;
	metadata: { title: string; date: string };
}>('./releases/*.svx');

const releases = Object.entries(releaseFiles)
	.map(([file, loadRelease]) => ({
		version: file.slice('./releases/'.length, -'.svx'.length),
		loadRelease
	}))
	.sort((a, b) => b.version.localeCompare(a.version, 'en', { numeric: true }));

export const load: PageLoad = async ({ params }) => {
	const index = params.version
		? releases.findIndex(({ version }) => version === params.version)
		: 0;
	const release = releases[index];
	if (!release) error(404, 'release not found');

	const { default: Content, metadata } = await release.loadRelease();

	return {
		Content,
		...metadata,
		version: release.version,
		newer: releases[index - 1]?.version,
		older: releases[index + 1]?.version
	};
};
