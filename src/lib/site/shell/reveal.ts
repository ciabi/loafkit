export function reveal(node: HTMLElement) {
	const view = node.ownerDocument.defaultView;
	if (!view || !('IntersectionObserver' in view) || !view.matchMedia) return;

	const motion = view.matchMedia('(prefers-reduced-motion: reduce)');
	if (motion.matches) return;

	const root = node.closest<HTMLElement>('#loaf');
	const bounds = root?.getBoundingClientRect();
	const viewportBottom = Math.min(bounds?.bottom ?? view.innerHeight, view.innerHeight);
	const viewportTop = Math.max(bounds?.top ?? 0, 0);
	const rect = node.getBoundingClientRect();
	// The page entrance already covers content that is visible when it mounts.
	if (rect.top < viewportBottom && rect.bottom > viewportTop) return;

	const observer = new view.IntersectionObserver(
		(entries) => {
			if (entries.some((entry) => entry.isIntersecting)) show();
		},
		{ root, rootMargin: '0px 0px -24px 0px', threshold: 0 }
	);

	function disconnect() {
		observer.disconnect();
		node.removeEventListener('focusin', show);
		motion.removeEventListener('change', preferenceChanged);
	}

	function show() {
		node.dataset.reveal = 'shown';
		disconnect();
	}

	function preferenceChanged(event: MediaQueryListEvent) {
		if (event.matches) show();
	}

	node.classList.add('site-reveal');
	node.dataset.reveal = 'pending';
	node.addEventListener('focusin', show);
	motion.addEventListener('change', preferenceChanged);
	observer.observe(node);

	return {
		destroy() {
			disconnect();
			node.classList.remove('site-reveal');
			delete node.dataset.reveal;
		}
	};
}
