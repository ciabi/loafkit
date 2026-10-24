// Heading boxes intersect the unobscured reading viewport; touching an edge is outside.
export function visibleHeadingSpan(
	headings: { top: number; bottom: number }[],
	top: number,
	bottom: number
): [number, number] {
	let first = -1;
	let last = -1;
	let current = 0;
	for (let index = 0; index < headings.length; index++) {
		const heading = headings[index];
		if (heading.top <= top) current = index;
		if (bottom > top && heading.bottom > top && heading.top < bottom) {
			if (first < 0) first = index;
			last = index;
		}
	}
	if (!headings.length) return [-1, -1];
	return first < 0 ? [current, current] : [first, last];
}
