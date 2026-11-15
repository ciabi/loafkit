import { expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import GitHubStars from '../src/lib/components/nav/GithubStars.svelte';

it('keeps counts optional, accepts real zero and rejects invalid repository destinations', async () => {
	for (const [repository, count, text] of [
		['ciabi/loafkit', undefined, null],
		['ciabi/loafkit', 0, '0'],
		['ciabi/loafkit', NaN, null],
		['../redirect', 7, null]
	] as const) {
		const target = document.createElement('div');
		let instance: ReturnType<typeof mount>;
		flushSync(() => { instance = mount(GitHubStars, { target, props: { repository, count } }); });
		expect(target.querySelector('.github-stars__count')?.textContent ?? null).toBe(text);
		expect(target.querySelector('a')?.getAttribute('href') ?? null).toBe(repository === '../redirect' ? null : 'https://github.com/ciabi/loafkit');
		await unmount(instance!);
	}
});
