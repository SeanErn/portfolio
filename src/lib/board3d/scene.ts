/**
 * Renderer, camera, controls and render loop for the CalcCharger board. Framework-free: Board3D.svelte
 * creates one with createBoardScene() and forwards its props.
 *
 * - Idle: a slow turntable on its own clock (or a fixed view with autoRotate off). Drag (mouse, pen,
 *   touch) turns it with inertia. The wheel is never captured, and touch keeps vertical page scrolling
 *   (touch-action: pan-y on the canvas).
 * - progress (0..1) drives the scene: exploded at the middle, assembled again at the end, while the view
 *   tilts from the top three-quarter view down to the underside. An explode override skips the curve.
 * - Callouts: each part gets a label that flies out with the explode, on the left or right by the part's
 *   screen position, with a leader line that tracks the part in 3D. A click picks a part.
 * - Reduced motion: a still three-quarter view; progress still sets the explode, without easing.
 * - Rendering stops when the canvas is off screen or the tab is hidden.
 * - Frames come from the page's one shared rAF loop (kit/motion), reads first, then writes.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { requestFrame, watchFrames } from '../kit/motion';
import type { BoardData, LayerSet } from './data';
import { buildBoard, type BoardModel, type FaceImages } from './model';
import type { Palette } from './palette';

export type SceneOptions = {
	canvas: HTMLCanvasElement;
	/** element the layer labels are positioned in (same box as the canvas) */
	labelLayer?: HTMLElement | null;
	/**
	 * element holding the part callouts (same box as the canvas): `.b3d-co[data-ref]` labels, and an svg
	 * with `.b3d-lead[data-ref]` paths, `.b3d-dot[data-ref]` circles and one `.b3d-ring` rect
	 */
	callouts?: { root: HTMLElement; refs: string[] } | null;
	/** a click or tap on the canvas picked this part (null: the board or empty space) */
	onPick?: (ref: string | null) => void;
	data: BoardData;
	layers: LayerSet;
	palette: Palette;
	/** pre-drawn face images; without them the faces are painted from the layers */
	faces?: FaceImages;
	reducedMotion: boolean;
	autoRotate?: boolean;
	labels?: boolean;
	/** follow the progress curve with the camera tilt (default true) */
	tilt?: boolean;
	/** resting yaw in degrees (default -32) */
	yaw?: number;
	/** resting yaw for a tall, narrow canvas, where an end-on view leaves room for the callouts */
	yawTall?: number;
	maxDpr?: number;
	onFirstFrame?: () => void;
	onContextLost?: () => void;
};

export type BoardScene = {
	setProgress(p: number, explode?: number | null): void;
	setPalette(p: Palette): void;
	setReducedMotion(r: boolean): void;
	setAutoRotate(on: boolean): void;
	setLabels(on: boolean): void;
	setTilt(on: boolean): void;
	setSelected(ref: string | null): void;
	/** current state, for tests */
	state(): { p: number; explode: number; yaw: number; pitch: number; running: boolean; frames: number };
	dispose(): void;
};

const DEG = Math.PI / 180;
const smooth = (a: number, b: number, x: number) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Explode amount for a scene progress: apart in the middle, together at both ends. */
export function explodeAt(p: number) {
	return smooth(0.06, 0.4, p) * (1 - smooth(0.62, 0.95, p));
}
/** Camera pitch (degrees above the board) for a scene progress: top view, a lower side view, the underside. */
export function pitchAt(p: number) {
	const a = smooth(0.0, 0.45, p);
	const c = smooth(0.62, 1, p);
	return lerp(lerp(27, 16, a), -24, c);
}

const STILL_YAW = -32;
const TURN_SPEED = 360 / 46; // degrees per second
/** gap between the canvas edge and a callout column, and between stacked callouts */
const COL_PAD = 4;
const GAP = 10;
/** where the leader meets a callout: beside its first line */
const LEAD_Y = 11;
/** extra height kept for a picked callout's note when callouts stack above and below the board */
const NOTE_ROOM = 44;
/**
 * How far apart the board comes on a tall, narrow canvas. The callouts take bands above and below it
 * there, so a full-height stack would leave the board only a strip of the width.
 */
const TALL_SPREAD = 0.55;
/** how far the callouts are out, for an explode amount */
const calloutsAt = (e: number) => smooth(0.4, 0.92, e);

export function createBoardScene(o: SceneOptions): BoardScene {
	const canvas = o.canvas;
	const renderer = new THREE.WebGLRenderer({
		canvas,
		antialias: true,
		alpha: true,
		premultipliedAlpha: true,
		powerPreference: 'high-performance'
	});
	renderer.setClearColor(0x000000, 0);
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.toneMapping = THREE.NeutralToneMapping;
	const maxDpr = o.maxDpr ?? 2;

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(28, 1, 1, 400);
	const pmrem = new THREE.PMREMGenerator(renderer);
	const room = new RoomEnvironment();
	const envRT = pmrem.fromScene(room, 0.04);
	scene.environment = envRT.texture;
	room.traverse((x) => {
		if (x instanceof THREE.Mesh) {
			x.geometry.dispose();
			(Array.isArray(x.material) ? x.material : [x.material]).forEach((mm: THREE.Material) => mm.dispose());
		}
	});

	const key = new THREE.DirectionalLight(0xffffff, 1);
	const fill = new THREE.HemisphereLight(0xffffff, 0x8a8f86, 1);
	const rim = new THREE.DirectionalLight(0xffffff, 1);
	scene.add(key, fill, rim);
	// lights follow the camera's yaw so the turntable always shows a lit top
	const lightRig = new THREE.Group();
	scene.add(lightRig);
	lightRig.add(key, rim, key.target, rim.target);
	key.position.set(-30, 60, 45);
	rim.position.set(25, 10, -60);

	let pal = o.palette;
	const applyLights = () => {
		scene.environmentIntensity = pal.envIntensity;
		key.intensity = pal.key;
		fill.intensity = pal.fill;
		rim.intensity = pal.rim;
		rim.color.set(pal.rimColor);
		renderer.toneMappingExposure = pal.exposure;
	};
	applyLights();

	// texture density follows the canvas size; capped at 2048 px across the board
	const cssW = Math.max(1, canvas.clientWidth || 600);
	const dpr = Math.min(devicePixelRatio || 1, maxDpr);
	const pxPerMm = Math.round(Math.min(76, Math.max(30, ((cssW * dpr) / 26) * 1.5)));
	const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
	const model: BoardModel = buildBoard(o.data, o.layers, pal, { pxPerMm, anisotropy: aniso, faces: o.faces });
	scene.add(model.root);

	// ------------------------------------------------------------------ layer labels
	let labelsOn = o.labels ?? true;
	type Label = { el: HTMLDivElement; id: string };
	const labelEls: Label[] = [];
	const layer = o.labelLayer ?? null;
	if (layer) {
		for (const s of model.sheets()) {
			const el = document.createElement('div');
			el.className = 'b3d-label';
			el.innerHTML = `<span class="b3d-code"></span><span class="b3d-name"></span>`;
			(el.children[0] as HTMLElement).textContent = s.code;
			(el.children[1] as HTMLElement).textContent = s.name;
			layer.appendChild(el);
			labelEls.push({ el, id: s.id });
		}
		for (const [ref, text] of [
			['J1', 'USB-C in'],
			['J2', 'Mini-B to calculator']
		] as const) {
			const el = document.createElement('div');
			el.className = 'b3d-label b3d-part';
			el.innerHTML = `<span class="b3d-code"></span><span class="b3d-name"></span>`;
			(el.children[0] as HTMLElement).textContent = ref;
			(el.children[1] as HTMLElement).textContent = text;
			layer.appendChild(el);
			labelEls.push({ el, id: ref });
		}
	}

	// ------------------------------------------------------------------ part callouts
	type Callout = {
		ref: string;
		el: HTMLElement;
		lead: SVGPathElement | null;
		dot: SVGCircleElement | null;
		/** eased fly-out, 0 tucked into the part, 1 out at its slot */
		e: number;
		w: number;
		h: number;
		side: 'l' | 'r' | '';
		/** sits above the board (top-side parts) rather than below it (the connectors) */
		up: boolean;
		/** stacked above or below the board: how far in from the column its leader's vertical runs, px */
		inset: number;
		ax: number;
		ay: number;
		slotY: number;
	};
	const coRoot = o.callouts?.root ?? null;
	const callouts: Callout[] = [];
	if (coRoot && o.callouts)
		for (const ref of o.callouts.refs) {
			const el = coRoot.querySelector<HTMLElement>(`.b3d-co[data-ref="${ref}"]`);
			if (!el) continue;
			callouts.push({
				ref,
				el,
				lead: coRoot.querySelector<SVGPathElement>(`.b3d-lead[data-ref="${ref}"]`),
				dot: coRoot.querySelector<SVGCircleElement>(`.b3d-dot[data-ref="${ref}"]`),
				e: 0,
				w: 0,
				h: 0,
				side: '',
				up: true,
				inset: 0,
				ax: 0,
				ay: 0,
				slotY: 0
			});
		}
	const ring = coRoot?.querySelector<SVGRectElement>('.b3d-ring') ?? null;
	{
		const b = new THREE.Box3();
		for (const c of callouts) {
			model.partBox(c.ref, b);
			c.up = (b.min.y + b.max.y) / 2 > model.thickness / 2;
		}
	}
	let selected: string | null = null;
	let needMeasure = true;
	/** how far the camera has made room for the callout columns, 0..1 */
	let coRoom = 0;

	// ------------------------------------------------------------------ state
	let reduced = o.reducedMotion;
	let autoRotate = o.autoRotate ?? true;
	let tilt = o.tilt ?? true;
	const yawWide = o.yaw ?? STILL_YAW;
	const yawTall = o.yawTall ?? yawWide;
	let tall = false;
	const restYaw = () => (tall ? yawTall : yawWide);
	let progress = 0;
	let explodeOverride: number | null = null;
	let explode = 0;
	let turn = yawWide; // turntable yaw, degrees
	let userYaw = 0;
	let userPitch = 0;
	let yawVel = 0; // degrees per second from drag inertia
	let lastInput = -1e9;
	let w = 1,
		h = 1;
	let frames = 0;
	let firstFrameSent = false;

	const targetExplode = () => explodeOverride ?? explodeAt(progress);

	// ------------------------------------------------------------------ sizing
	// the canvas size is read in the frame's read phase and applied in its write phase
	let rw = 1,
		rh = 1;
	const resize = () => {
		const nw = Math.max(1, Math.round(rw));
		const nh = Math.max(1, Math.round(rh));
		const d = Math.min(devicePixelRatio || 1, maxDpr);
		if (nw === w && nh === h && renderer.getPixelRatio() === d) return false;
		w = nw;
		h = nh;
		const wasTall = tall;
		tall = w / h < 1.1;
		if (tall !== wasTall) {
			model.setSpread(tall ? TALL_SPREAD : 1);
			fitE = -1;
		}
		renderer.setPixelRatio(d);
		renderer.setSize(w, h, false);
		return true;
	};
	const ro = new ResizeObserver(() => {
		needMeasure = true;
		invalidate();
	});
	ro.observe(canvas);
	document.fonts?.ready.then(() => {
		needMeasure = true;
		invalidate();
	});

	// ------------------------------------------------------------------ camera fit
	const bb = new THREE.Box3();
	const ctr = new THREE.Vector3();
	let fitE = -1;
	let hullPts: THREE.Vector3[] = [];
	let cy = -4;
	const fit = () => {
		if (Math.abs(fitE - explode) < 0.004 && fitE >= 0) return;
		fitE = explode;
		model.box(bb);
		bb.getCenter(ctr);
		cy = ctr.y;
		hullPts = model.hull();
	};

	/**
	 * Camera distance that keeps every hull point inside the frustum, for the worst of a ring of yaws at this
	 * pitch, so the turntable never clips and the zoom does not pump as the board turns. For a point q
	 * (relative to the target) and the unit vector f from target to camera, depth = d - q.f, and the point
	 * fits when |q.right| <= th * depth and |q.up| <= tv * depth.
	 */
	const FIT_YAWS = 24;
	const fv = new THREE.Vector3();
	const rv = new THREE.Vector3();
	const uv = new THREE.Vector3();
	const qv = new THREE.Vector3();
	const ringYaws = Array.from({ length: FIT_YAWS }, (_, i) => (i / FIT_YAWS) * Math.PI * 2);
	const fitDistance = (pitch: number, tv: number, th: number, yaws: number[]) => {
		let d = 0;
		const cp = Math.cos(pitch),
			sp = Math.sin(pitch);
		for (const a of yaws) {
			fv.set(cp * Math.sin(a), sp, cp * Math.cos(a));
			rv.set(Math.cos(a), 0, -Math.sin(a)); // horizontal, perpendicular to f
			uv.crossVectors(fv, rv); // camera up
			for (const p of hullPts) {
				qv.set(p.x, p.y - cy, p.z);
				const along = qv.dot(fv);
				d = Math.max(d, along + Math.abs(qv.dot(rv)) / th, along + Math.abs(qv.dot(uv)) / tv);
			}
		}
		return d;
	};

	/** the widest callout plus its leader stub, in px, so the camera can leave that much room per side */
	const coColumn = () => {
		let m = 0;
		for (const c of callouts) m = Math.max(m, c.w);
		return m ? m + COL_PAD + 26 : 0;
	};
	/**
	 * On a tall canvas the callouts stack above and below the board instead of beside it: the height one
	 * group needs on its fuller side, plus room for a picked callout's note.
	 */
	const zoneNeed = (up: boolean) => {
		const g = callouts.filter((c) => c.up === up);
		if (!g.length) return 0;
		let hMax = 0;
		for (const c of g) hMax = Math.max(hMax, c.ref === selected ? 0 : c.h);
		hMax = hMax || 40;
		const per = (side: string) => g.filter((c) => c.side === side).length;
		const n = g.some((c) => c.side) ? Math.max(per('l'), per('r')) : Math.ceil(g.length / 2);
		return COL_PAD + n * (hMax + GAP) + NOTE_ROOM;
	};
	/** heights kept clear above and below the board on a tall canvas, at the current room */
	let zoneUp = 0,
		zoneDn = 0;

	const target = new THREE.Vector3();
	const placeCamera = (yawDeg: number, pitchDeg: number) => {
		fit();
		const pitch = pitchDeg * DEG;
		const aspect = w / h;
		camera.aspect = aspect;
		const tv = Math.tan((camera.fov * DEG) / 2);
		const th = tv * aspect;
		const roomL = labelsOn && layer ? smooth(0.3, 0.9, explode) : 0;
		// make space for the layer labels on the right when wide enough
		const labelShare = (w > 560 ? 0.2 : 0.16) * roomL;
		// and for the callouts: columns on both sides, or on a tall canvas, bands above and below
		const stacked = tall && callouts.length > 0;
		const coShare = callouts.length && !stacked ? Math.min(0.7, (2 * coColumn()) / w) * coRoom : 0;
		zoneUp = stacked ? zoneNeed(true) * coRoom : 0;
		zoneDn = stacked ? zoneNeed(false) * coRoom : 0;
		const band = Math.max(0.3, 1 - (zoneUp + zoneDn) / h);
		// 6% margin on every side
		const yaw = yawDeg * DEG;
		// a turntable fits every yaw so the zoom never pumps; a still board fits the view around its own yaw
		const yaws = animating() ? ringYaws : [yaw - 12 * DEG, yaw, yaw + 12 * DEG];
		const dist = fitDistance(pitch, tv * band * 0.94, th * (1 - labelShare) * (1 - coShare) * 0.94, yaws);
		target.set(0, cy, 0);
		camera.position.set(
			target.x + dist * Math.cos(pitch) * Math.sin(yaw),
			target.y + dist * Math.sin(pitch),
			target.z + dist * Math.cos(pitch) * Math.cos(yaw)
		);
		camera.near = Math.max(0.5, dist - 60);
		camera.far = dist + 60;
		camera.lookAt(target);
		// the board sits in the middle of the room the labels leave
		const shiftY = (zoneUp - zoneDn) / 2;
		if (labelShare > 0 || Math.abs(shiftY) > 0.5) camera.setViewOffset(w, h, labelShare * w * 0.5, -shiftY, w, h);
		else camera.clearViewOffset();
		camera.updateProjectionMatrix();
		lightRig.rotation.y = yaw;
	};

	// ------------------------------------------------------------------ layer labels per frame
	const v = new THREE.Vector3();
	const corner = new THREE.Vector3();
	const pbox = new THREE.Box3();
	const labelW = new WeakMap<HTMLElement, number>();
	const placeLabels = () => {
		if (!layer || !labelEls.length) return;
		const show = labelsOn;
		const sheets = model.sheets();
		const hx = model.half.x,
			hz = model.half.z;
		const narrow = w < 560;
		for (const L of labelEls) {
			let op = 0;
			let x = 0,
				y = 0;
			const s = sheets.find((q) => q.id === L.id);
			if (s) {
				op = show ? s.opacity : 0;
				if (op > 0.01) {
					// the outline corner that is furthest right on screen
					let best = -Infinity;
					for (const [cx, cz] of [
						[hx, hz],
						[hx, -hz],
						[-hx, hz],
						[-hx, -hz]
					]) {
						corner.set(cx, s.y, cz).project(camera);
						if (corner.x > best) {
							best = corner.x;
							v.copy(corner);
						}
					}
					x = (v.x * 0.5 + 0.5) * w;
					y = (-v.y * 0.5 + 0.5) * h;
				}
			} else {
				op = show ? smooth(0.55, 0.95, explode) : 0;
				if (op > 0.01) {
					// rightmost corner of the part's box, at mid height (J1) or near the plug's tip (J2)
					model.partBox(L.id, pbox);
					const py = L.id === 'J2' ? pbox.min.y + 1.2 : (pbox.min.y + pbox.max.y) / 2;
					let best = -Infinity;
					for (const [cx, cz] of [
						[pbox.min.x, pbox.min.z],
						[pbox.min.x, pbox.max.z],
						[pbox.max.x, pbox.min.z],
						[pbox.max.x, pbox.max.z]
					]) {
						corner.set(cx, py, cz).project(camera);
						if (corner.x > best) {
							best = corner.x;
							v.copy(corner);
						}
					}
					x = (v.x * 0.5 + 0.5) * w;
					y = (-v.y * 0.5 + 0.5) * h;
				}
			}
			if (op <= 0.01) {
				if (L.el.style.opacity !== '0') L.el.style.opacity = '0';
				continue;
			}
			L.el.style.opacity = op.toFixed(3);
			if (L.el.classList.contains('b3d-narrow') !== narrow) {
				L.el.classList.toggle('b3d-narrow', narrow);
				labelW.delete(L.el);
			}
			const lw = (labelW.get(L.el) ?? labelW.set(L.el, L.el.offsetWidth).get(L.el)!) || 60;
			L.el.style.transform = `translate3d(${Math.round(Math.max(0, Math.min(x, w - lw - 2)))}px, ${Math.round(y)}px, 0)`;
		}
	};

	// ------------------------------------------------------------------ callouts per frame
	const proj = new THREE.Vector3();
	const project = (x: number, y: number, z: number) => {
		proj.set(x, y, z).project(camera);
		return [(proj.x * 0.5 + 0.5) * w, (-proj.y * 0.5 + 0.5) * h] as const;
	};
	/** stack one column's callouts top to bottom near their anchors without overlaps, inside [lo, hi] */
	const stack = (col: Callout[], lo: number, hi: number, key: (c: Callout) => number = (c) => c.ay) => {
		col.sort((a, b) => key(a) - key(b));
		let y = lo;
		for (const c of col) {
			c.slotY = Math.max(y, c.ay - LEAD_Y);
			y = c.slotY + c.h + GAP;
		}
		let bottom = hi;
		for (let i = col.length - 1; i >= 0; i--) {
			const c = col[i];
			c.slotY = Math.min(c.slotY, bottom - c.h);
			bottom = c.slotY - GAP;
		}
		// A column that doesn't fit with full gaps (a picked callout's note makes it taller) closes its gaps
		// up to fill [lo, hi] exactly, so the lowest callout stays in view. Taller even with no gaps, it
		// keeps its top edge in view.
		if (col.length && col[0].slotY < lo) {
			const sum = col.reduce((s, c) => s + c.h, 0);
			const gap = col.length > 1 ? Math.max(0, Math.min(GAP, (hi - lo - sum) / (col.length - 1))) : 0;
			let y2 = lo;
			for (const c of col) {
				c.slotY = y2;
				y2 += c.h + gap;
			}
		}
	};
	const ringBox = new THREE.Box3();
	/** returns true while a callout is still easing */
	const placeCallouts = (dt: number) => {
		if (!callouts.length) return false;
		let moving = false;
		const base = calloutsAt(explode);
		let maxE = 0;
		for (const c of callouts) {
			model.partBox(c.ref, pbox);
			// top parts: the middle of the top face; connectors: the middle of the body
			const top = pbox.max.y > model.thickness + 0.3;
			const [ax, ay] = project(
				(pbox.min.x + pbox.max.x) / 2,
				top ? pbox.max.y : (pbox.min.y + pbox.max.y) / 2,
				(pbox.min.z + pbox.max.z) / 2
			);
			c.ax = ax;
			c.ay = ay;
			const t = Math.max(base, c.ref === selected ? 1 : 0);
			if (reduced) c.e = t;
			else {
				c.e += (t - c.e) * (1 - Math.exp(-dt / 0.12));
				if (Math.abs(t - c.e) < 0.002) c.e = t;
				else moving = true;
			}
			maxE = Math.max(maxE, c.e);
		}
		coRoom = maxE;

		// sides by screen position, kept about even so neither column overflows
		const byX = callouts.slice().sort((a, b) => a.ax - b.ax);
		const [mx] = project(0, cy, 0);
		const n = byX.length;
		const left = Math.min(Math.ceil(n / 2), Math.max(Math.floor(n / 2), byX.filter((c) => c.ax < mx).length));
		const cols: [Callout[], Callout[]] = [byX.slice(0, left), byX.slice(left)];
		cols[0].forEach((c) => (c.side = 'l'));
		cols[1].forEach((c) => (c.side = 'r'));
		const stacked = zoneUp > 0 || zoneDn > 0;
		if (stacked)
			// Above and below the board, each leader runs straight down (or up) beside the callouts nearer the
			// board, then to its part. The callout furthest from the board takes the innermost run and the
			// innermost part, so no leader crosses a callout or another run.
			cols.forEach((col, side) => {
				const inward = (c: Callout) => (side ? c.ax : -c.ax);
				const up = col.filter((c) => c.up);
				const dn = col.filter((c) => !c.up);
				stack(up, COL_PAD, Math.max(COL_PAD + 40, zoneUp), inward);
				stack(dn, Math.min(h - COL_PAD - 40, h - zoneDn), h - COL_PAD, (c) => -inward(c));
				up.forEach((c, i) => (c.inset = 10 + (up.length - 1 - i) * 7));
				dn.forEach((c, i) => (c.inset = 10 + i * 7));
			});
		else for (const col of cols) stack(col, COL_PAD, h - COL_PAD);

		for (const c of callouts) {
			const l = c.side === 'l';
			// The leader grows out of the part to the callout's slot while the callout slides in beside it and
			// fades up. Callouts only move sideways, so their slots never overlap on the way out.
			const sx = l ? COL_PAD + c.w : w - COL_PAD - c.w;
			const k = c.e * c.e * (3 - 2 * c.e);
			const ey = c.slotY + LEAD_Y;
			const slide = (1 - k) * 36;
			const lx = l ? sx + slide - c.w : sx - slide;
			const op = smooth(0.35, 1, c.e);
			const dim = selected && c.ref !== selected ? 0.32 : 1;
			if (c.el.dataset.side !== c.side) c.el.dataset.side = c.side;
			c.el.style.transform = `translate3d(${lx.toFixed(1)}px, ${(ey - LEAD_Y).toFixed(1)}px, 0)`;
			c.el.style.opacity = (op * dim).toFixed(3);
			c.el.style.visibility = op < 0.02 ? 'hidden' : 'visible';
			c.el.style.pointerEvents = op > 0.5 ? 'auto' : 'none';
			if (c.lead) {
				const s0 = l ? sx + 6 : sx - 6;
				const f = (n: number) => n.toFixed(1);
				let d = '';
				if (k > 0.005 && stacked) {
					const xv = l ? sx + c.inset : sx - c.inset;
					const yz = c.up ? Math.max(ey, zoneUp - 2) : Math.min(ey, h - zoneDn + 2);
					d = `M${f(c.ax)} ${f(c.ay)}L${f(xv)} ${f(yz)}V${f(ey)}H${f(s0)}`;
				} else if (k > 0.005) {
					const s1 = l ? s0 + 12 : s0 - 12;
					d = `M${f(c.ax)} ${f(c.ay)}L${f(s1)} ${f(ey)}H${f(s0)}`;
				}
				c.lead.setAttribute('d', d);
				c.lead.style.strokeDasharray = `${k.toFixed(4)} 2`;
				c.lead.style.opacity = String(dim);
			}
			if (c.dot) {
				c.dot.setAttribute('cx', c.ax.toFixed(1));
				c.dot.setAttribute('cy', c.ay.toFixed(1));
				c.dot.style.opacity = (Math.min(1, c.e * 3) * dim).toFixed(3);
			}
		}

		// a ring around the selected part
		if (ring) {
			if (selected && callouts.some((c) => c.ref === selected)) {
				model.partBox(selected, ringBox);
				let x0 = Infinity,
					y0 = Infinity,
					x1 = -Infinity,
					y1 = -Infinity;
				for (const x of [ringBox.min.x, ringBox.max.x])
					for (const y of [ringBox.min.y, ringBox.max.y])
						for (const z of [ringBox.min.z, ringBox.max.z]) {
							const [px, py] = project(x, y, z);
							x0 = Math.min(x0, px);
							y0 = Math.min(y0, py);
							x1 = Math.max(x1, px);
							y1 = Math.max(y1, py);
						}
				const pad = 6;
				ring.setAttribute('x', (x0 - pad).toFixed(1));
				ring.setAttribute('y', (y0 - pad).toFixed(1));
				ring.setAttribute('width', (x1 - x0 + 2 * pad).toFixed(1));
				ring.setAttribute('height', (y1 - y0 + 2 * pad).toFixed(1));
				ring.style.opacity = '1';
			} else ring.style.opacity = '0';
		}
		return moving;
	};
	const measureCallouts = () => {
		for (const c of callouts) {
			c.w = c.el.offsetWidth;
			c.h = c.el.offsetHeight;
		}
	};

	// ------------------------------------------------------------------ input
	const ray = new THREE.Raycaster();
	const ndc = new THREE.Vector2();
	const pickAt = (clientX: number, clientY: number) => {
		const r = canvas.getBoundingClientRect();
		ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
		ray.setFromCamera(ndc, camera);
		// the first solid thing under the pointer, so the board hides what is behind it
		const hit = ray.intersectObject(model.root, true).find((x) => !(x.object instanceof THREE.Line) && x.object.visible);
		return hit ? model.refOf(hit.object) : null;
	};
	let drag: { id: number; x: number; y: number; t: number; x0: number; y0: number; t0: number } | null = null;
	const onDown = (e: PointerEvent) => {
		if (e.button !== 0 && e.pointerType === 'mouse') return;
		const now = performance.now();
		drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: now, x0: e.clientX, y0: e.clientY, t0: now };
		canvas.setPointerCapture?.(e.pointerId);
		yawVel = 0;
		lastInput = now;
		canvas.classList.add('b3d-dragging');
		wake();
	};
	const onMove = (e: PointerEvent) => {
		if (!drag || e.pointerId !== drag.id) return;
		const now = performance.now();
		const dx = e.clientX - drag.x;
		const dy = e.clientY - drag.y;
		const dt = Math.max(1, now - drag.t) / 1000;
		const k = 0.45; // degrees per pixel
		userYaw -= dx * k;
		// touch keeps vertical movement for page scrolling; mouse and pen also tilt
		if (e.pointerType !== 'touch') userPitch = Math.max(-35, Math.min(35, userPitch + dy * k * 0.6));
		yawVel = Math.max(-300, Math.min(300, lerp(yawVel, (-dx * k) / dt, 0.5)));
		drag.x = e.clientX;
		drag.y = e.clientY;
		drag.t = now;
		lastInput = now;
		invalidate();
	};
	const onUp = (e: PointerEvent) => {
		if (!drag || e.pointerId !== drag.id) return;
		const d = drag;
		const now = performance.now();
		if (now - d.t > 80) yawVel = 0;
		drag = null;
		canvas.classList.remove('b3d-dragging');
		if (reduced) yawVel = 0;
		lastInput = now;
		// a tap, not a drag: pick what is under it
		if (e.type === 'pointerup' && o.onPick && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6 && now - d.t0 < 600) {
			yawVel = 0;
			o.onPick(pickAt(e.clientX, e.clientY));
		}
		wake();
	};
	canvas.addEventListener('pointerdown', onDown);
	canvas.addEventListener('pointermove', onMove);
	canvas.addEventListener('pointerup', onUp);
	canvas.addEventListener('pointercancel', onUp);
	canvas.addEventListener('lostpointercapture', onUp);

	// ------------------------------------------------------------------ visibility
	let onScreen = true;
	let pageVisible = document.visibilityState !== 'hidden';
	const io = new IntersectionObserver(
		(entries) => {
			onScreen = entries.some((e) => e.isIntersecting);
			wake();
		},
		{ rootMargin: '120px 0px' }
	);
	io.observe(canvas);
	const onVis = () => {
		pageVisible = document.visibilityState !== 'hidden';
		wake();
	};
	document.addEventListener('visibilitychange', onVis);

	let lost = false;
	const onLost = (e: Event) => {
		e.preventDefault();
		lost = true;
		o.onContextLost?.();
	};
	canvas.addEventListener('webglcontextlost', onLost);

	// ------------------------------------------------------------------ loop
	let running = false;
	let last = 0;
	let dirty = true;
	let live = false;
	const animating = () => !reduced && autoRotate;
	const invalidate = () => {
		dirty = true;
		wake();
	};
	function wake() {
		if (!lost && onScreen && pageVisible) requestFrame();
	}
	const offFrames = watchFrames({
		read() {
			live = !lost && onScreen && pageVisible;
			if (!live) return;
			const r = canvas.getBoundingClientRect();
			rw = r.width;
			rh = r.height;
			if (needMeasure && callouts.length) {
				measureCallouts();
				needMeasure = false;
				dirty = true;
			}
		},
		write(now) {
			if (!live) return (running = false);
			return (running = tick(now));
		}
	});

	function tick(now: number) {
		if (!running) last = now - 16;
		const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
		last = now;
		let moving = false;

		// explode follows its target, eased unless reduced motion
		const te = targetExplode();
		if (reduced) explode = te;
		else explode += (te - explode) * (1 - Math.exp(-dt / 0.11));
		if (Math.abs(te - explode) < 0.0005) explode = te;
		else moving = true;

		if (!reduced) {
			if (autoRotate) turn += TURN_SPEED * dt * (1 - 0.65 * smooth(0.2, 0.9, explode));
			if (!drag && Math.abs(yawVel) > 0.5) {
				userYaw += yawVel * dt;
				yawVel *= Math.exp(-dt * 3.6);
				moving = true;
			} else if (!drag) yawVel = 0;
			// a mouse tilt drifts back to the scene's pitch a while after the last drag
			if (!drag && now - lastInput > 2500 && Math.abs(userPitch) > 0.05) {
				userPitch *= Math.exp(-dt * 1.5);
				moving = true;
			}
		}
		if (resize()) dirty = true;

		// with an explode override the camera still follows p (the old scroll title turned the assembled board over
		// with p and explode 0); BoardScene passes no p, so it stays at the top view
		const basePitch = tilt && !reduced ? pitchAt(progress) : 27;
		const yaw = (reduced || !autoRotate ? restYaw() : turn) + userYaw;
		const pitch = Math.max(-60, Math.min(70, basePitch + userPitch));
		if (dirty || moving || animating() || drag) {
			model.setExplode(explode);
			placeCamera(yaw, pitch);
			renderer.render(scene, camera);
			placeLabels();
			if (placeCallouts(dt)) moving = true;
			frames++;
			dirty = false;
			if (!firstFrameSent) {
				firstFrameSent = true;
				o.onFirstFrame?.();
				warmUp();
			}
		}
		return !!(animating() || moving || drag);
	}

	// after the first frame, build and upload the exploded-view sheets while the page is idle
	let warmHandle = 0;
	function warmUp() {
		const run = () => {
			warmHandle = 0;
			if (lost) return;
			const { objects, textures } = model.prepare();
			for (const t of textures) renderer.initTexture(t);
			const was = objects.map((x) => x.visible);
			objects.forEach((x) => (x.visible = true));
			renderer.compile(scene, camera);
			objects.forEach((x, i) => (x.visible = was[i]));
		};
		const ric = (globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
			.requestIdleCallback;
		warmHandle = ric ? ric(run, { timeout: 1500 }) : (setTimeout(run, 300) as unknown as number);
	}

	invalidate();

	const api: BoardScene = {
		setProgress(p: number, ex?: number | null) {
			const np = Math.min(1, Math.max(0, Number.isFinite(p) ? p : 0));
			const no = ex === undefined || ex === null || !Number.isFinite(ex) ? null : Math.min(1, Math.max(0, ex));
			if (np === progress && no === explodeOverride) return;
			progress = np;
			explodeOverride = no;
			invalidate();
		},
		setPalette(p: Palette) {
			if (JSON.stringify(p) === JSON.stringify(pal)) return;
			pal = p;
			applyLights();
			model.setPalette(p);
			invalidate();
		},
		setReducedMotion(r: boolean) {
			reduced = r;
			if (r) {
				yawVel = 0;
				userPitch = 0;
			}
			invalidate();
		},
		setAutoRotate(on: boolean) {
			autoRotate = on;
			invalidate();
		},
		setLabels(on: boolean) {
			labelsOn = on;
			invalidate();
		},
		setTilt(on: boolean) {
			tilt = on;
			invalidate();
		},
		setSelected(ref: string | null) {
			if (ref === selected) return;
			selected = ref;
			needMeasure = true;
			invalidate();
		},
		state: () => ({
			p: progress,
			explode,
			yaw: (reduced || !autoRotate ? restYaw() : turn) + userYaw,
			pitch: userPitch,
			running,
			frames
		}),
		dispose() {
			offFrames();
			running = false;
			lost = true;
			if (warmHandle) {
				const cic = (globalThis as { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback;
				if (cic) cic(warmHandle);
				clearTimeout(warmHandle);
			}
			ro.disconnect();
			io.disconnect();
			document.removeEventListener('visibilitychange', onVis);
			canvas.removeEventListener('pointerdown', onDown);
			canvas.removeEventListener('pointermove', onMove);
			canvas.removeEventListener('pointerup', onUp);
			canvas.removeEventListener('pointercancel', onUp);
			canvas.removeEventListener('lostpointercapture', onUp);
			canvas.removeEventListener('webglcontextlost', onLost);
			for (const L of labelEls) L.el.remove();
			labelEls.length = 0;
			callouts.length = 0;
			model.dispose();
			envRT.dispose();
			pmrem.dispose();
			scene.environment = null;
			scene.clear();
			renderer.renderLists.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
			delete (canvas as { __board3d?: BoardScene }).__board3d;
		}
	};
	// a handle for tests and devtools: document.querySelector('canvas').__board3d.state()
	Object.defineProperty(canvas, '__board3d', { value: api, configurable: true });
	return api;
}
