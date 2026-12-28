<script lang="ts">
	import Callout from '$lib/components/misc/callout.svelte';
</script>

<article class="about">
	<h1>about this example</h1>

	<p class="lead">
		this is a downloader screen modeled after the public cobalt.tools interface. you paste a link, pick a mode,
		and see what a file would be. it’s built with loafkit components and the site’s design tokens, with no new
		styles invented for the sake of the example.
	</p>

	<h2>what follows the reference</h2>
	<p>
		the shape comes from cobalt: a left rail, one link field, a mode switcher, a supported services list, and a
		queue button. the order of those controls is the same, and the input placeholder is deliberately plain. the
		page is organized around a single task, so the next action is never more than one step away.
	</p>

	<h2>what it isn’t</h2>
	<p>
		it isn’t cobalt. it doesn’t use their artwork, copy, or claims, and it isn’t affiliated with or endorsed by
		the cobalt project. the credit in the footer is there so the inspiration stays visible without pretending to
		be the original.
	</p>

	<Callout variant="warning" title="there is no downloader">
		<p>
			links are parsed and checked in your browser. nothing is uploaded, processed, or downloaded, and no
			endpoint is invented. the request panel shows what a downloader would be asked for, and you can copy that
			request for your own use.
		</p>
	</Callout>

	<h2>what’s interactive</h2>
	<ul>
		<li>switching pages, including the beta remux and the secondary pages</li>
		<li>validating a link, with specific errors for empty input, malformed URLs, and unsupported services</li>
		<li>choosing audio, mute, or auto mode, and copying the request to the clipboard</li>
		<li>reading preferences and resetting them, all of which shape the request preview</li>
		<li>opening the supported services list and the processing queue</li>
	</ul>

	<p class="note">
		remux, donate, and updates are simple pages because those flows aren’t part of this example. the remux page
		explains the idea, and the donate page explains why there’s no payment form here.
	</p>
</article>

<style>
	.about {
		width: min(40rem, 100%);
		margin: 0 auto;
		padding: 2rem 1.5rem 3rem;
	}

	.about h1 {
		margin: 0 0 0.75rem;
		font-size: 1.5rem;
		font-weight: 600;
	}

	.about h2 {
		margin: 1.75rem 0 0.5rem;
		font-size: 1rem;
		font-weight: 600;
	}

	.about p,
	.about li {
		color: var(--loaf-text);
		font-size: 0.9375rem;
		line-height: 1.7;
	}

	.about p {
		margin: 0 0 0.75rem;
	}

	.about .lead {
		font-size: 1rem;
	}

	.about ul {
		margin: 0 0 1rem;
		padding-left: 1.125rem;
	}

	.about li + li {
		margin-top: 0.25rem;
	}

	.about .note {
		margin-top: 1.25rem;
		color: var(--loaf-text-muted);
		font-size: 0.8125rem;
	}
</style>