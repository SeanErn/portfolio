/** Small helpers for scroll-driven animation. `p` is always a 0..1 progress value. */

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Progress through the sub-range [a, b] of p, clamped to 0..1. */
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smoothstep. */
export const ease = (t: number) => t * t * (3 - 2 * t);
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
export const easeIn = (t: number) => t ** 3;

/** 0 → 1 → 0 window: fades in over [a, b], holds, fades out over [c, d]. */
export const win = (p: number, a: number, b: number, c: number, d: number) =>
	ease(seg(p, a, b)) * (1 - ease(seg(p, c, d)));

/** Context key the /lab route uses to pin every <Pinned> to a fixed progress. */
export const FORCED_PROGRESS = 'forced-progress';

/**
 * One requestAnimationFrame per frame for every scroll scene: all layout reads first, then all
 * writes, so Firefox never reflows between them. Scroll and resize only ask for a frame.
 * `write` returns true while it still wants frames (easing toward its target).
 */
export type FrameJob = { read: () => void; write: (t: number) => boolean };

const jobs = new Set<FrameJob>();
let raf = 0;

const frame = (t: number) => {
	raf = 0;
	for (const j of jobs) j.read();
	let more = false;
	for (const j of jobs) if (j.write(t)) more = true;
	if (more) requestFrame();
};

export const requestFrame = () => {
	if (!raf) raf = requestAnimationFrame(frame);
};

export function watchFrames(job: FrameJob) {
	jobs.add(job);
	if (jobs.size === 1) {
		addEventListener('scroll', requestFrame, { passive: true });
		addEventListener('resize', requestFrame);
	}
	requestFrame();
	return () => {
		jobs.delete(job);
		if (!jobs.size) {
			removeEventListener('scroll', requestFrame);
			removeEventListener('resize', requestFrame);
		}
	};
}

/** Font weight for a 0..1 value, for the variable grotesk's weight axis. */
export const wght = (t: number, lo = 200, hi = 900) => Math.round(lerp(lo, hi, clamp(t)));
