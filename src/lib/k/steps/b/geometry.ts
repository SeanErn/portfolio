/**
 * Layout for StepsB, in px from the stage size and the measured height of each step's words.
 *
 * Three steps climb as usual. The fourth step ("After that") is drawn twice, as two parallel lanes
 * a few px apart: software on the upper left, hardware on the lower right. Both leave F (the end of
 * the "Fall 2027" tread) and climb one riser, one tread and one more riser to J, where they join.
 * From J the 2030 landing runs right on its own, and "2030" stands on it.
 *
 *   software: up (r1 + e), across (d4 - e), up (r2 - e), across e   to J
 *   hardware: across e, up r1, across (d4 - e), up r2               to J
 *
 * Any path that only goes up and right from F to J is d4 + r1 + r2 long, so both lanes drawn at the
 * same speed reach J together. "After that" hangs under the hardware lane, like every other step's
 * words hang under their tread.
 */
import { clamp } from '../../../kit/motion';

export type Pt = [number, number];
export type Block = { x: number; y: number; w: number };
/** `from` is the side the word slides in from: out of the line it labels */
export type Lane = { x: number; y: number; tx: string; ty: string; from: 'below' | 'above' | 'left' };

export type Layout = {
	W: number;
	H: number;
	wide: boolean;
	F: number;
	fs: number;
	lab: number;
	gap: number;
	sw: number;
	blocks: Block[];
	/** where the 2030 phrase sits: beside "2030" on the landing, or hanging under the landing */
	side: boolean;
	phrase: Block;
	/** rails 0-2 are the first three treads, 3 and 4 the lanes, 5 the 2030 landing */
	rails: Pt[][];
	lanes: Lane[];
	/** how far along its lane (0..1) the drawing is when each lane word should show */
	laneAt: number[];
	split: Pt;
	join: Pt;
	over: number;
};

/** "2030" at full weight, as a share of the font size */
export const W2030 = 2.48;

/**
 * `hs` holds the measured height of steps 0-3 (name and phrase) and of the 2030 phrase alone.
 * `k` (1 or less) shrinks the type and spacing on short screens; the component lowers it until
 * `over` (px the scene runs past the bottom of the stage) is 0.
 */
export function layout(W: number, H: number, hs: number[], capBottom: number, gutter: number, k = 1): Layout {
	const wide = W >= 700 && W / H >= 0.8;
	const g = gutter;
	const F = k * (wide ? Math.min(clamp(W * 0.056, 40, 104), H * 0.085) : Math.min(W * 0.105, H * 0.072, 76));
	const fs = Math.max(13, k * (wide ? clamp(W * 0.0115, 14, 17) : clamp(W * 0.022, 14, 17)));
	const lab = wide ? clamp(W * 0.0095, 13, 15) : 13;
	const gap = Math.round(k * (wide ? 8 : 6));
	const sw = wide ? (W < 1000 ? 7 : 8) : W < 600 ? 6 : 7;
	const e = Math.round(sw * 2.6); // lane to lane, centre to centre
	const pad = k * (wide ? 14 : 10); // tread to the words under it
	const stand = k * (wide ? 5 : 4); // "2030" to the landing it stands on
	const gb = k * (wide ? 18 : 14); // one step's words to the words of the step below
	const clear = wide ? 16 : 12; // words clear of the riser on their left
	const labH = lab * 1.3;
	const labW = lab * 7.2; // "SOFTWARE" / "HARDWARE", uppercase and tracked
	const labGap = 6; // a lane word to its lane
	// hardware tread to the "After that" words. On wide screens the hardware word sits beside the
	// lane's last riser, so the words hang as close as under any other tread. Otherwise the word
	// sits between the tread and the words.
	const labOff = wide ? pad : labGap + labH + Math.round(k * 12);

	// a guess until the words are measured
	const est = (lines: number) => F * 0.9 + gap + lines * fs * 1.35;
	const h = [0, 1, 2, 3].map((i) => hs[i] || est(2));
	const nameH = F * 0.9;
	const w2030 = F * W2030;

	// horizontal
	const side = wide;
	const phW = side ? Math.max(fs * 15, Math.min(fs * 19, W * 0.22)) : 0;
	const sideGap = Math.max(18, F * 0.3);
	const landW = side ? clear + w2030 + sideGap + phW + clear : 0;
	let dx: number, d4: number;
	if (wide) {
		// four equal steps, then the landing
		const room = W - 2 * g - sw - landW;
		d4 = Math.max(e + 2 * clear + labW, Math.min(room / 4, W * 0.15));
		dx = Math.min((room - d4) / 3, W * 0.15);
	} else {
		dx = clamp(W * 0.065, 18, 44);
		d4 = clamp(W * 0.22, 56, 150);
	}
	const xs = [0, 1, 2, 3].map((i) => g + sw / 2 + i * dx);
	const Fx = xs[3];
	const Jx = Fx + d4;
	const Lx = wide ? Jx + landW : W - g;

	const wMax = (x: number, em: number) => Math.min(fs * em, W - g - x);
	const blocks: Block[] = [0, 1, 2].map((i) => {
		const x = xs[i] - (i === 0 ? sw / 2 : 0) + (i === 0 ? 0 : clear);
		return { x, y: 0, w: wide ? wMax(x, 23) : W - g - x };
	});
	const x3 = Fx + e + clear;
	blocks.push({ x: x3, y: 0, w: wide ? wMax(x3, 23) : W - g - x3 });
	const x4 = Jx + clear;
	blocks.push({ x: x4, y: 0, w: wide ? w2030 + sideGap + phW : W - g - x4 });
	const phX = side ? x4 + w2030 + sideGap : x4;
	const phrase: Block = { x: phX, y: 0, w: side ? phW : W - g - x4 };
	const ph = hs[4] || 4 * fs * 1.35;

	// vertical
	const topM = Math.max(10, H * 0.025);
	const botM = Math.max(10, H * 0.025);
	const top4 = side ? Math.max(nameH, ph) : nameH;
	// a step's words only have to clear the words of the step below: the tread below sits to the
	// left of them
	const dy0 = Math.max(h[1], h[2]) + gb;
	// under the hardware lane: its word (narrow screens), then "After that", clear of the Fall 2027 words
	const r10 = Math.max(sw / 2 + labOff + h[3] + gb - pad, dy0 * 0.8);
	// the second riser: tall enough that the 2030 phrase (when it hangs under the landing) clears
	// the hardware word, and never shorter than a few lane widths
	const r20 = Math.max(side ? 0 : pad + ph + gb, e + sw * 4, dy0 * (side ? 0.75 : 0.45));
	const head = topM + top4 + stand + sw / 2;
	const tail = sw / 2 + pad + h[0] + botM;
	let dy = dy0;
	let r1 = r10;
	let r2 = r20;
	let slack = H - capBottom - (head + r2 + r1 + 2 * dy + tail);
	if (slack > 0) {
		const ddy = Math.min(slack * 0.22, F * 0.6);
		const dr1 = Math.min(slack * 0.14, F * 0.4);
		const dr2 = Math.min(slack * 0.16, F * 0.6);
		dy += ddy;
		r1 += dr1;
		r2 += dr2;
		slack -= 2 * ddy + dr1 + dr2;
	}
	const off = Math.max(0, slack) * 0.45;
	const Jy = capBottom + off + head;
	const Hy = Jy + r2; // hardware tread
	const Sy = Hy - e; // software tread
	const Fy = Hy + r1;
	const ys = [Fy + 2 * dy, Fy + dy, Fy];

	for (let i = 0; i < 3; i++) blocks[i].y = ys[i] + sw / 2 + pad;
	blocks[3].y = Hy + sw / 2 + labOff;
	blocks[4].y = Jy - sw / 2 - stand - nameH;
	phrase.y = side ? Jy - sw / 2 - stand - ph : Jy + sw / 2 + pad;

	const rails: Pt[][] = [
		[[xs[0], ys[0]], [xs[1], ys[0]], [xs[1], ys[1]]],
		[[xs[1], ys[1]], [xs[2], ys[1]], [xs[2], ys[2]]],
		[[xs[2], ys[2]], [Fx, Fy]],
		[[Fx, Fy], [Fx, Sy], [Jx - e, Sy], [Jx - e, Jy], [Jx, Jy]],
		[[Fx, Fy], [Fx + e, Fy], [Fx + e, Hy], [Jx, Hy], [Jx, Jy]],
		[[Jx, Jy], [Lx, Jy]]
	];

	// software stands on its tread, against its second riser. Hardware sits on the far side of the
	// pair: beside its last riser on wide screens (so it can't pass for a heading over "After that"),
	// or under its tread where the 2030 phrase needs that space. Neither crosses the other lane.
	const lanes: Lane[] = [
		{ x: Jx - e - sw / 2 - clear * 0.75, y: Sy - sw / 2 - labGap, tx: '-100%', ty: '-100%', from: 'below' },
		wide
			? { x: Jx + sw / 2 + clear * 0.75, y: (Hy + Jy) / 2, tx: '0px', ty: '-50%', from: 'left' }
			: { x: x3, y: Hy + sw / 2 + labGap, tx: '0px', ty: '0px', from: 'above' }
	];

	const tot = d4 + r1 + r2;
	// each word shows once its line is drawn next to it: when the lane heads are most of the way
	// along their treads, or (hardware on wide screens) once its head is climbing the last riser
	const onTread = (r1 + e + (d4 - e) * 0.8) / tot;
	const laneAt = [onTread, wide ? (r1 + d4 + r2 * 0.3) / tot + 0.06 : onTread];

	return {
		W,
		H,
		wide,
		F,
		fs,
		lab,
		gap,
		sw,
		blocks,
		side,
		phrase,
		rails,
		lanes,
		laneAt,
		split: [Fx, Fy],
		join: [Jx, Jy],
		over: Math.max(0, -slack)
	};
}

/** The first `t` (0..1) of a polyline by length, and the point where it ends. */
export function cut(pts: Pt[], t: number): { pts: Pt[]; head: Pt; t: number } {
	const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
	const total = segs.reduce((a, b) => a + b, 0);
	let left = clamp(t) * total;
	const out: Pt[] = [pts[0]];
	for (let i = 0; i < segs.length; i++) {
		const a = pts[i];
		const b = pts[i + 1];
		if (left >= segs[i]) {
			out.push(b);
			left -= segs[i];
			continue;
		}
		const k = segs[i] ? left / segs[i] : 0;
		out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
		break;
	}
	return { pts: out, head: out[out.length - 1], t };
}
