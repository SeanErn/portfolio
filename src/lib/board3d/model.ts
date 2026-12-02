/**
 * The CalcCharger board as a three.js group, built from the KiCad data.
 *
 * Frame: X = KiCad x, Z = KiCad y (both relative to the outline's centre), Y up out of the top copper.
 * The bottom face is at y = 0 and the top face at y = thickness.
 *
 * Assembled, the board is one core slab with two painted faces. Exploded, the faces give way to separate
 * sheets (bottom mask and silk, bottom copper, core, top copper, top mask, top silk), the top parts lift
 * off and the two connectors drop away.
 */
import * as THREE from 'three';
import type { BoardData, Footprint, LayerSet } from './data';
import type { Palette } from './palette';
import { createPainter, type Painter, type SheetKind } from './textures';
import { Geo, chip0805, miniB, sot23_6, tails, usbC, type Mats } from './parts';

export type SheetInfo = {
	id: string;
	code: string;
	name: string;
	/** current height of the sheet, model space */
	y: number;
	opacity: number;
};

/**
 * Optional pre-drawn face images (for example the gerber renders in assets/face-*.png). Each spans the
 * outline's bounding box; `bottomMirrored` means the bottom image is drawn as seen from below.
 * Without them the faces are painted from layers.json in the palette's colours.
 */
export type FaceImages = { top?: TexImageSource | null; bottom?: TexImageSource | null; bottomMirrored?: boolean };

export type BoardModel = {
	root: THREE.Group;
	thickness: number;
	/** half extents of the outline (x, z) */
	half: { x: number; z: number };
	setExplode(e: number): void;
	/** scales how far apart everything moves at full explode (1 = the full spread) */
	setSpread(k: number): void;
	/** model-space box of everything at the current explode */
	box(out: THREE.Box3): THREE.Box3;
	/** corner points that hull the model at the current explode (outline box per sheet span, part boxes) */
	hull(): THREE.Vector3[];
	sheets(): SheetInfo[];
	/** model-space box of a part (without its pin tails), for the current explode */
	partBox(ref: string, out: THREE.Box3): THREE.Box3;
	/** the movable parts by reference (U1, R1, J1...), for picking */
	parts(): { ref: string; obj: THREE.Object3D }[];
	/** the part reference an object belongs to, or null for the board itself */
	refOf(o: THREE.Object3D | null): string | null;
	setPalette(p: Palette): void;
	setAnisotropy(n: number): void;
	/**
	 * Build the exploded-view sheets ahead of time (normally done on the first explode) and return the
	 * objects and textures to warm up, so a scroll into the explode does not hitch.
	 */
	prepare(): { objects: THREE.Object3D[]; textures: THREE.Texture[] };
	dispose(): void;
};

const smooth = (a: number, b: number, x: number) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

/** Separation of each sheet at full explode, mm. */
const GAP = 1.75;
const SHEETS: { id: SheetKind | 'Core'; code: string; name: string; step: number }[] = [
	{ id: 'B.Mask', code: 'B.Mask', name: 'mask + silk', step: -2 },
	{ id: 'B.Cu', code: 'B.Cu', name: 'bottom copper', step: -1 },
	{ id: 'Core', code: 'Core', name: 'FR-4', step: 0 },
	{ id: 'F.Cu', code: 'F.Cu', name: 'top copper', step: 1 },
	{ id: 'F.Mask', code: 'F.Mask', name: 'solder mask', step: 2 },
	{ id: 'F.Silk', code: 'F.Silk', name: 'silkscreen', step: 3 }
];

export function buildBoard(
	data: BoardData,
	layerSet: LayerSet,
	palette: Palette,
	opts: { pxPerMm: number; anisotropy: number; faces?: FaceImages }
): BoardModel {
	const T = data.thickness;
	const ox = data.origin.x,
		oy = data.origin.y;
	const b = data.bounds;
	const W = b.maxX - b.minX,
		H = b.maxY - b.minY;
	const X = (kx: number) => kx - ox;
	const Z = (ky: number) => ky - oy;
	let pal = palette;
	let aniso = opts.anisotropy;

	const geo = new Geo();
	const mats: THREE.Material[] = [];
	const keepMat = <M extends THREE.Material>(m: M) => (mats.push(m), m);
	const textures: THREE.Texture[] = [];

	const root = new THREE.Group();
	root.name = 'CalcCharger';
	const board = new THREE.Group();
	root.add(board);

	// ------------------------------------------------------------------ outline with drill holes
	// shape space: (kx - ox, oy - ky); rotateX(-90deg) then maps shape y to z = ky - oy
	const shape = new THREE.Shape();
	data.outline.forEach(([x, y], i) => (i ? shape.lineTo(X(x), -Z(y)) : shape.moveTo(X(x), -Z(y))));
	shape.closePath();
	for (const h of data.holes) {
		const r = h.d / 2;
		const p = new THREE.Path();
		if (h.x2 === undefined || h.y2 === undefined) {
			p.absarc(X(h.x), -Z(h.y), r, 0, Math.PI * 2, false);
		} else {
			const ax = X(h.x),
				ay = -Z(h.y),
				bx = X(h.x2),
				by = -Z(h.y2);
			const a = Math.atan2(by - ay, bx - ax);
			p.absarc(ax, ay, r, a + Math.PI / 2, a + (Math.PI * 3) / 2, false);
			p.absarc(bx, by, r, a - Math.PI / 2, a + Math.PI / 2, false);
			p.closePath();
		}
		shape.holes.push(p);
	}

	const uvFix = (g: THREE.BufferGeometry) => {
		const pos = g.attributes.position;
		const uv = g.attributes.uv;
		for (let i = 0; i < pos.count; i++) {
			const kx = pos.getX(i) + ox;
			const ky = pos.getZ(i) + oy;
			uv.setXY(i, (kx - b.minX) / W, (b.maxY - ky) / H);
		}
		uv.needsUpdate = true;
		return g;
	};
	const topGeo = geo.get('faceTop', () => uvFix(new THREE.ShapeGeometry(shape, 10).rotateX(-Math.PI / 2)));
	const botGeo = geo.get('faceBot', () => {
		const g = topGeo.clone();
		const idx = g.index!;
		for (let i = 0; i < idx.count; i += 3) {
			const a = idx.getX(i + 1);
			idx.setX(i + 1, idx.getX(i + 2));
			idx.setX(i + 2, a);
		}
		const n = g.attributes.normal;
		for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, -1, 0);
		return g;
	});
	const coreGeo = geo.get('core', () => {
		const g = new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false, curveSegments: 10 });
		g.rotateX(-Math.PI / 2);
		return g;
	});

	// ------------------------------------------------------------------ materials
	const std = (color: string, roughness: number, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
		keepMat(new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra }));
	const m: Mats = {
		plastic: std(pal.plastic, 0.62),
		cavity: std(pal.cavity, 0.9),
		metal: std(pal.metal, 0.36, 1),
		metalDark: std(pal.metalDark, 0.42, 1),
		tin: std(pal.tin, 0.32, 1),
		ceramic: std(pal.ceramic, 0.7),
		resistor: std(pal.resistor, 0.5),
		marker: std('#6d726e', 0.6)
	};
	const coreCap = std(pal.core, 0.8);
	const coreSide = std(pal.coreEdge, 0.75);
	const faceMat = () =>
		keepMat(
			new THREE.MeshStandardMaterial({
				roughness: 1,
				metalness: 1,
				polygonOffset: true,
				polygonOffsetFactor: -1,
				polygonOffsetUnits: -2
			})
		);
	const topMat = faceMat();
	const botMat = faceMat();

	const core = new THREE.Mesh(coreGeo, [coreCap, coreSide]);
	board.add(core);
	const topFace = new THREE.Mesh(topGeo, topMat);
	topFace.position.y = T + 0.002;
	const botFace = new THREE.Mesh(botGeo, botMat);
	botFace.position.y = -0.002;
	board.add(topFace, botFace);

	// ------------------------------------------------------------------ textures
	let painter: Painter = createPainter(data, layerSet, pal, opts.pxPerMm);
	const tex = (c: HTMLCanvasElement, srgb: boolean) => {
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
		t.anisotropy = aniso;
		t.generateMipmaps = true;
		t.minFilter = THREE.LinearMipmapLinearFilter;
		textures.push(t);
		return t;
	};
	const dropTex = (t: THREE.Texture | null | undefined) => {
		if (!t) return;
		t.dispose();
		const i = textures.indexOf(t);
		if (i >= 0) textures.splice(i, 1);
	};
	const imageTex = (img: TexImageSource, mirror: boolean) => {
		const t = new THREE.Texture(img as THREE.Texture['image']);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = aniso;
		t.minFilter = THREE.LinearMipmapLinearFilter;
		if (mirror) {
			t.repeat.x = -1;
			t.offset.x = 1;
		}
		t.needsUpdate = true;
		textures.push(t);
		return t;
	};
	const paintFaces = () => {
		for (const [side, mat] of [
			['F', topMat],
			['B', botMat]
		] as const) {
			const f = painter.face(side);
			const img = side === 'F' ? opts.faces?.top : opts.faces?.bottom;
			dropTex(mat.map);
			dropTex(mat.roughnessMap);
			mat.map = img ? imageTex(img, side === 'B' && !!opts.faces?.bottomMirrored) : tex(f.color, true);
			mat.roughnessMap = mat.metalnessMap = tex(f.orm, false);
			mat.needsUpdate = true;
		}
	};
	paintFaces();

	// ------------------------------------------------------------------ exploded sheets (built on first use)
	type Sheet = { info: (typeof SHEETS)[number]; obj: THREE.Object3D; base: number; mat?: THREE.MeshStandardMaterial; line: THREE.LineLoop };
	const lineMat = keepMat(
		new THREE.LineBasicMaterial({ color: pal.line, transparent: true, opacity: 0, depthWrite: false })
	);
	const lineGeo = geo.get('outlineLine', () => {
		const pts = data.outline.map(([x, y]) => new THREE.Vector3(X(x), 0, Z(y)));
		return new THREE.BufferGeometry().setFromPoints(pts);
	});
	let sheets: Sheet[] | null = null;
	const sheetMat = (kind: SheetKind) => {
		const copper = kind === 'F.Cu' || kind === 'B.Cu';
		return keepMat(
			new THREE.MeshStandardMaterial({
				map: tex(painter.sheet(kind), true),
				roughness: copper ? 0.34 : kind === 'F.Silk' ? 0.8 : 0.5,
				metalness: copper ? 0.9 : 0,
				side: THREE.DoubleSide,
				// Blend rather than alpha-test: an alpha test leaves stair-stepped cutout edges and drops thin
				// features at grazing angles. The sheets are flat, stacked and far apart, so three.js's
				// back-to-front sort of transparent objects orders them correctly from above and from below.
				transparent: true,
				depthWrite: kind !== 'F.Silk'
			})
		);
	};
	const buildSheets = () => {
		sheets = SHEETS.map((info) => {
			let obj: THREE.Object3D;
			let mat: THREE.MeshStandardMaterial | undefined;
			let base: number;
			if (info.id === 'Core') {
				obj = core;
				base = 0;
			} else {
				mat = sheetMat(info.id);
				obj = new THREE.Mesh(topGeo, mat);
				base = info.step > 0 ? T + 0.004 * info.step : -0.004 * -info.step;
				obj.visible = false;
				board.add(obj);
			}
			const line = new THREE.LineLoop(lineGeo, lineMat);
			line.position.y = info.id === 'Core' ? T : 0;
			line.renderOrder = 1;
			if (info.id === 'Core') core.add(line);
			else obj.add(line);
			return { info, obj, base, mat, line };
		});
	};

	// ------------------------------------------------------------------ parts
	type Movable = { obj: THREE.Object3D; base: number; lift: number; ref: string };
	const movables: Movable[] = [];
	const fp = (ref: string) => data.footprints.find((f) => f.ref === ref);
	const place = (f: Footprint, body: THREE.Object3D) => {
		const g = new THREE.Group();
		g.position.set(X(f.x), 0, Z(f.y));
		g.rotation.y = THREE.MathUtils.degToRad(f.rot);
		g.add(body);
		return g;
	};
	const heights: Record<string, number> = { C1: 1.25, C2: 0.85 };
	const stagger: Record<string, number> = { U1: 1.4, C2: 0.5, C1: 1.0, R1: 0.7, R2: 0.7 };
	const topLift = 3 * GAP + 1.8;
	for (const f of data.footprints) {
		if (f.side !== 'top') continue;
		let body: THREE.Object3D | null = null;
		if (/^R/.test(f.ref)) body = chip0805(geo, m, 'R', 0.5);
		else if (/^C/.test(f.ref)) body = chip0805(geo, m, 'C', heights[f.ref] ?? 0.85);
		else if (/SOT-23-6/.test(f.lib)) body = sot23_6(geo, m);
		if (!body) continue;
		const wrap = new THREE.Group();
		wrap.add(place(f, body));
		wrap.position.y = T;
		wrap.userData.ref = f.ref;
		board.add(wrap);
		movables.push({ obj: wrap, base: T, lift: topLift + (stagger[f.ref] ?? 0.6), ref: f.ref });
	}

	const pinsFor = (f: Footprint) =>
		f.pads
			.filter((p) => p.type === 'thru_hole')
			.map((p) => {
				const hole =
					data.holes.find((h) => {
						const cx = h.x2 === undefined ? h.x : (h.x + h.x2) / 2;
						const cy = h.y2 === undefined ? h.y : (h.y + (h.y2 ?? h.y)) / 2;
						return Math.hypot(cx - p.x, cy - p.y) < 0.06;
					}) ?? null;
				const d = hole?.d ?? p.drill?.[0] ?? 0.6;
				const sx = hole && hole.x2 !== undefined ? Math.abs(hole.x2 - hole.x) + d : d;
				const sz = hole && hole.y2 !== undefined ? Math.abs(hole.y2 - hole.y) + d : d;
				return { x: X(p.x), z: Z(p.y), sx, sz };
			});
	const fillets: THREE.Object3D[] = [];
	const connector = (ref: 'J1' | 'J2', build: (f: Footprint) => THREE.Object3D, protrude: number, lift: number) => {
		const f = fp(ref);
		if (!f) return;
		const wrap = new THREE.Group();
		wrap.add(place(f, build(f)));
		const t = tails(geo, m, pinsFor(f), T, protrude);
		wrap.add(t.pins);
		board.add(t.fillets);
		fillets.push(t.fillets);
		wrap.userData.ref = ref;
		board.add(wrap);
		movables.push({ obj: wrap, base: 0, lift, ref });
	};
	const fabOf = (f: Footprint) => f.fab ?? f.courtyard ?? { minX: -3, minY: -3, maxX: 3, maxY: 3 };
	connector('J1', (f) => usbC(geo, m, fabOf(f)), 0.4, -(2 * GAP + 2.6));
	connector('J2', (f) => miniB(geo, m, fabOf(f)), 0.3, -(2 * GAP + 3.4));

	// ------------------------------------------------------------------ explode
	let explode = 0;
	/** sheet separation at full explode, after setSpread */
	let gap = GAP;
	let eP = 0,
		eL = 0;
	const setExplode = (e: number) => {
		explode = Math.min(1, Math.max(0, e));
		eP = smooth(0, 0.6, explode);
		eL = smooth(0.3, 1, explode);
		for (const mv of movables) mv.obj.position.y = mv.base + mv.lift * (gap / GAP) * eP;
		const apart = explode > 0.0015;
		topFace.visible = botFace.visible = !apart;
		for (const f of fillets) f.visible = !apart;
		if (apart && !sheets) buildSheets();
		if (sheets)
			for (const s of sheets) {
				if (s.info.id !== 'Core') {
					s.obj.visible = apart;
					s.obj.position.y = s.base + s.info.step * gap * eL;
				}
			}
		lineMat.opacity = pal.lineOpacity * smooth(0.25, 0.9, eL);
		lineMat.visible = lineMat.opacity > 0.002;
	};
	setExplode(0);
	const setSpread = (k: number) => {
		gap = GAP * k;
		setExplode(explode);
	};

	/** model-space box of a part at the current explode */
	const partBox = (ref: string, out: THREE.Box3) => {
		const mv = movables.find((x) => x.ref === ref);
		out.makeEmpty();
		if (!mv) return out;
		mv.obj.updateMatrixWorld(true);
		// skip the pin tails: they would pull the box up through the board
		mv.obj.children.forEach((c) => {
			if (!(c instanceof THREE.InstancedMesh)) out.expandByObject(c);
		});
		return out;
	};

	const box = (out: THREE.Box3) => {
		root.updateMatrixWorld(true);
		out.makeEmpty();
		// connectors and parts set the vertical span; the outline sets the horizontal one
		out.expandByPoint(new THREE.Vector3(-W / 2, 0, -H / 2));
		out.expandByPoint(new THREE.Vector3(W / 2, T, H / 2));
		for (const mv of movables) {
			const bb = new THREE.Box3().setFromObject(mv.obj);
			out.union(bb);
		}
		if (sheets && explode > 0.0015) {
			out.expandByPoint(new THREE.Vector3(0, T + 3 * gap * eL, 0));
			out.expandByPoint(new THREE.Vector3(0, -2 * gap * eL, 0));
		}
		return out;
	};

	const hull = () => {
		root.updateMatrixWorld(true);
		const pts: THREE.Vector3[] = [];
		const corners = (bx: THREE.Box3) => {
			for (const x of [bx.min.x, bx.max.x])
				for (const y of [bx.min.y, bx.max.y])
					for (const z of [bx.min.z, bx.max.z]) pts.push(new THREE.Vector3(x, y, z));
		};
		const apart = !!sheets && explode > 0.0015;
		corners(
			new THREE.Box3(
				new THREE.Vector3(-W / 2, apart ? -2 * gap * eL : 0, -H / 2),
				new THREE.Vector3(W / 2, T + (apart ? 3 * gap * eL : 0), H / 2)
			)
		);
		// each part on its own, so the frame follows the real silhouette rather than one big box
		const bx = new THREE.Box3();
		for (const mv of movables) corners(bx.setFromObject(mv.obj));
		return pts;
	};

	const sheetsInfo = (): SheetInfo[] =>
		SHEETS.map((info) => ({
			id: info.id,
			code: info.code,
			name: info.id === 'Core' ? `FR-4 · ${T} mm` : info.name,
			y:
				info.id === 'Core'
					? T / 2
					: (info.step > 0 ? T : 0) + info.step * gap * eL,
			opacity: smooth(0.55, 0.95, eL)
		}));

	const setPalette = (p: Palette) => {
		pal = p;
		m.plastic.color.set(p.plastic);
		m.cavity.color.set(p.cavity);
		m.metal.color.set(p.metal);
		m.metalDark.color.set(p.metalDark);
		m.tin.color.set(p.tin);
		m.ceramic.color.set(p.ceramic);
		m.resistor.color.set(p.resistor);
		coreCap.color.set(p.core);
		coreSide.color.set(p.coreEdge);
		lineMat.color.set(p.line);
		painter.dispose();
		painter = createPainter(data, layerSet, pal, opts.pxPerMm);
		paintFaces();
		if (sheets)
			for (const s of sheets)
				if (s.mat && s.info.id !== 'Core') {
					dropTex(s.mat.map);
					s.mat.map = tex(painter.sheet(s.info.id), true);
					s.mat.needsUpdate = true;
				}
		setExplode(explode);
	};

	return {
		root,
		thickness: T,
		half: { x: W / 2, z: H / 2 },
		setExplode,
		setSpread,
		box,
		hull,
		sheets: sheetsInfo,
		partBox,
		parts: () => movables.map((mv) => ({ ref: mv.ref, obj: mv.obj })),
		refOf(o: THREE.Object3D | null) {
			for (let x = o; x; x = x.parent) if (typeof x.userData.ref === 'string') return x.userData.ref;
			return null;
		},
		setPalette,
		prepare() {
			if (!sheets) buildSheets();
			return {
				objects: (sheets ?? []).filter((x) => x.info.id !== 'Core').map((x) => x.obj),
				textures: textures.slice()
			};
		},
		setAnisotropy(n: number) {
			aniso = n;
			for (const t of textures) {
				t.anisotropy = n;
				t.needsUpdate = true;
			}
		},
		dispose() {
			root.traverse((o) => {
				if (o instanceof THREE.InstancedMesh) o.dispose();
			});
			geo.dispose();
			mats.forEach((x) => x.dispose());
			textures.forEach((t) => t.dispose());
			textures.length = 0;
			painter.dispose();
			root.clear();
		}
	};
}
