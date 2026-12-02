<script lang="ts">
	/**
	 * A pinned kinetic scene. The section is `length` vh of extra scroll; a 100svh stage sticks to the
	 * top while it passes and `children` gets progress p = 0..1.
	 *
	 * Firefox notes (scroll-linked motion bounced there before):
	 * - only things inside the sticky stage move, and only by transform/opacity (plus the font weight
	 *   of absolutely placed words, which can't push anything else around);
	 * - scroll only asks for a frame; one shared rAF reads every scene's rect, then writes;
	 * - p eases toward the scroll position with a short time constant, so stepped wheel scrolling
	 *   reads as motion instead of jumps. Big jumps (anchor links) snap.
	 *
	 * Reduced motion: no pinning and no scrubbing; the stage shows `still` (the scene's key state).
	 * /lab forces p through the FORCED_PROGRESS context.
	 *
	 * Short, wide screens (a phone held sideways, SHORT below): a pinned stage only gets the screen's
	 * 390px or so, which none of the scenes can fit, so they fall back to the reduced-motion still,
	 * drawn on a taller stage (about a tablet's proportions) that scrolls by like any other block. The
	 * stage is a size container then, so scenes measure height in cqh, not svh: with no container
	 * around them (pinned, or reduced motion on a normal screen) 1cqh is 1svh, so nothing else
	 * changes. `pinShort` keeps a scene pinned there because it fits (the 3D board).
	 *
	 * A scene can also find a screen too short on its own (the staircase on a phone with its browser
	 * bars showing): it passes `staticH`, and gets the same still on a static stage that tall.
	 */
	import { getContext, onMount, type Snippet } from 'svelte';
	import { FORCED_PROGRESS, clamp, watchFrames } from '../kit/motion';

	/** Keep in step with the media query in the styles below. */
	const SHORT = '(orientation: landscape) and (max-height: 500px)';

	let {
		length = 150,
		still = 1,
		id,
		label,
		tone = 'paper',
		pinShort = false,
		shortH,
		staticH,
		children
	}: {
		length?: number;
		still?: number;
		id?: string;
		label: string;
		tone?: 'paper' | 'ink' | 'shock';
		pinShort?: boolean;
		/** The static stage's height on SHORT screens wider than 700px, when 75vw isn't enough. */
		shortH?: string;
		/** Set when the screen is too short for this scene pinned: the static stage's height. */
		staticH?: string;
		children: Snippet<[number]>;
	} = $props();

	const forced = getContext<number | undefined>(FORCED_PROGRESS);
	let el: HTMLElement;
	// svelte-ignore state_referenced_locally
	let p = $state(forced ?? 0);
	let mqFixed = $state(forced !== undefined);
	const fixed = $derived(mqFixed || !!staticH);
	let cur = -1;

	$effect(() => {
		if (forced !== undefined) return;
		if (fixed) p = still;
		else cur = -1;
	});

	onMount(() => {
		if (forced !== undefined) return;
		const mq = matchMedia('(prefers-reduced-motion: reduce)');
		const short = matchMedia(SHORT);
		let target = 0;
		let last = 0;
		let moving = false;

		const off = watchFrames({
			read() {
				if (fixed) return;
				const r = el.getBoundingClientRect();
				const travel = r.height - innerHeight;
				target = travel > 0 ? clamp(-r.top / travel) : r.top < 0 ? 1 : 0;
			},
			write(t) {
				if (fixed) return false;
				const d = target - cur;
				if (cur < 0 || Math.abs(d) > 0.3 || Math.abs(d) < 0.0004) {
					cur = target;
				} else {
					const dt = moving ? Math.min(50, Math.max(1, t - last)) : 16;
					cur += d * (1 - Math.exp(-dt / 70));
				}
				last = t;
				moving = cur !== target;
				if (p !== cur) p = cur;
				return moving;
			}
		});

		const onMq = () => {
			mqFixed = mq.matches || (!pinShort && short.matches);
		};
		onMq();
		mq.addEventListener('change', onMq);
		short.addEventListener('change', onMq);
		return () => {
			off();
			mq.removeEventListener('change', onMq);
			short.removeEventListener('change', onMq);
		};
	});
</script>

<section
	bind:this={el}
	{id}
	class="scene {tone}"
	class:fixed
	class:pin-short={pinShort}
	class:tall={!!staticH}
	style:--short-h={shortH}
	style:--static-h={staticH}
	style:--len={length}
	aria-label={label}
>
	<div class="stage">{@render children(p)}</div>
</section>

<style>
	.scene {
		position: relative;
		height: calc(var(--len) * 1vh + 100vh);
		height: calc(var(--len) * 1vh + 100svh);
	}
	.stage {
		position: sticky;
		top: 0;
		height: 100vh;
		height: 100svh;
		overflow: hidden;
		contain: layout paint;
	}
	.paper .stage {
		background: var(--paper);
		color: var(--ink);
	}
	.ink .stage {
		background: var(--ink);
		color: var(--paper);
	}
	.shock .stage {
		background: var(--shock-stage);
		color: var(--on-shock);
	}
	.fixed {
		height: auto;
	}
	.fixed .stage {
		position: relative;
		height: auto;
		min-height: 100vh;
		min-height: 100svh;
	}
	@media (prefers-reduced-motion: reduce) {
		.scene {
			height: auto;
		}
		.stage {
			position: relative;
			height: auto;
			min-height: 100svh;
		}
	}
	/* too short for this scene pinned (staticH): static, on a stage tall enough for it, which is the
	   size container the scene measures from */
	.scene.tall .stage {
		position: relative;
		height: max(100vh, var(--static-h));
		height: max(100svh, var(--static-h));
		min-height: 0;
		container-type: size;
	}
	/* SHORT above: static, on a stage about a tablet's proportions (taller where the phone layouts
	   apply), with an explicit height so it can be the size container the scene measures from */
	@media (orientation: landscape) and (max-height: 500px) {
		.scene:not(.pin-short) {
			height: auto;
		}
		.scene:not(.pin-short) .stage {
			position: relative;
			height: max(100svh, var(--short-h, 75vw), var(--static-h, 0px));
			min-height: 0;
			container-type: size;
		}
	}
	@media (orientation: landscape) and (max-height: 500px) and (max-width: 700px) {
		.scene:not(.pin-short) .stage {
			height: max(100svh, 133vw, var(--static-h, 0px));
		}
	}
</style>
