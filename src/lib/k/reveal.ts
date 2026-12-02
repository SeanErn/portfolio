/**
 * Adds `in` to an element the first time it comes on screen, for the one-shot heading reveals in
 * app.css. It's a one-time CSS transition, not tied to the scroll position.
 */
export function reveal(node: HTMLElement) {
	node.classList.add('rv');
	const io = new IntersectionObserver(
		(es) => {
			for (const e of es)
				if (e.isIntersecting) {
					node.classList.add('in');
					io.disconnect();
				}
		},
		{ rootMargin: '0px 0px -12% 0px' }
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
}
