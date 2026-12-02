/**
 * Low-poly bodies for the CalcCharger parts, in each footprint's own frame:
 * X = KiCad local x, Z = KiCad local y, Y up from the board face the part sits on.
 * Bottom-side parts are built hanging into -Y. Sizes come from the datasheets and the footprints' F.Fab
 * outlines (see the PCB design review): 0805 2.0 x 1.25, SOT-23-6 2.9 x 1.6 x 1.1, GCT USB4085
 * 8.94 x 3.16 with its mouth on the board edge, Hirose UX20-MB-5P 2.4 mm housing plus a 10.1 mm shell.
 */
import * as THREE from 'three';
import type { Bounds } from './data';

export type Mats = {
	plastic: THREE.MeshStandardMaterial;
	cavity: THREE.MeshStandardMaterial;
	metal: THREE.MeshStandardMaterial;
	metalDark: THREE.MeshStandardMaterial;
	tin: THREE.MeshStandardMaterial;
	ceramic: THREE.MeshStandardMaterial;
	resistor: THREE.MeshStandardMaterial;
	marker: THREE.MeshStandardMaterial;
};

/** Geometry cache so identical parts share buffers; everything here is disposed by the model. */
export class Geo {
	private cache = new Map<string, THREE.BufferGeometry>();
	get<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
		let g = this.cache.get(key);
		if (!g) this.cache.set(key, (g = make()));
		return g as T;
	}
	dispose() {
		this.cache.forEach((g) => g.dispose());
		this.cache.clear();
	}
}

function roundedRect(w: number, h: number, r: number, cx = 0, cy = 0) {
	const s = new THREE.Shape();
	const x = cx - w / 2,
		y = cy - h / 2;
	r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
	s.moveTo(x + r, y);
	s.lineTo(x + w - r, y);
	s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
	s.lineTo(x + w, y + h - r);
	s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
	s.lineTo(x + r, y + h);
	s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
	s.lineTo(x, y + r);
	s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
	return s;
}
const stadium = (w: number, h: number) => roundedRect(w, h, Math.min(w, h) / 2);

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) {
	const m = new THREE.Mesh(geo, mat);
	m.position.set(x, y, z);
	return m;
}

/** A rounded box (bevelled extrusion), centred on x/z, bottom at y = 0. */
function slab(geo: Geo, w: number, h: number, d: number, r: number, bevel = 0.05) {
	return geo.get(`slab${w},${h},${d},${r},${bevel}`, () => {
		const b = Math.min(bevel, h / 3);
		const g = new THREE.ExtrudeGeometry(roundedRect(w - 2 * b, d - 2 * b, Math.max(0, r - b)), {
			depth: h - 2 * b,
			bevelEnabled: b > 0,
			bevelThickness: b,
			bevelSize: b,
			bevelSegments: 1,
			curveSegments: 3
		});
		g.rotateX(-Math.PI / 2);
		g.translate(0, b, 0);
		return g;
	});
}

/** 0805 chip resistor or capacitor, long axis along X. */
export function chip0805(geo: Geo, m: Mats, kind: 'R' | 'C', h: number) {
	const g = new THREE.Group();
	const L = 2.0,
		W = 1.25,
		cap = 0.4;
	g.add(mesh(slab(geo, L - 2 * cap + 0.02, h * (kind === 'R' ? 0.92 : 1), W - 0.02, 0.06, 0.04), kind === 'C' ? m.ceramic : m.resistor));
	for (const s of [-1, 1]) g.add(mesh(slab(geo, cap, h, W, 0.08, 0.06), m.tin, s * (L / 2 - cap / 2), 0, 0));
	if (kind === 'R') {
		// the white-ish alumina shows on the sides of a thick-film resistor; a thin top coat sits on it
		g.add(mesh(slab(geo, L - 2 * cap, h * 0.7, W, 0.02, 0.02), m.ceramic));
	}
	return g;
}

/** SOT-23-6: body 1.6 (X) x 2.9 (Z), gull-wing leads along X, pin 1 at -X -Z. */
export function sot23_6(geo: Geo, m: Mats) {
	const g = new THREE.Group();
	g.add(mesh(slab(geo, 1.6, 1.0, 2.9, 0.08, 0.08), m.plastic, 0, 0.1, 0));
	const lead = geo.get('sotLead', () => {
		// a bent lead seen from the side: out of the body, down, out along the board
		const s = new THREE.Shape();
		s.moveTo(0, 0.45);
		s.lineTo(0.22, 0.45);
		s.lineTo(0.36, 0.1);
		s.lineTo(0.62, 0.1);
		s.lineTo(0.62, 0);
		s.lineTo(0.3, 0);
		s.lineTo(0.16, 0.35);
		s.lineTo(0, 0.35);
		s.closePath();
		const e = new THREE.ExtrudeGeometry(s, { depth: 0.38, bevelEnabled: false });
		e.translate(0, 0, -0.19);
		return e;
	});
	for (const side of [-1, 1])
		for (const z of [-0.95, 0, 0.95]) {
			const l = mesh(lead, m.tin, side * 0.78, 0, z);
			if (side < 0) l.rotation.y = Math.PI;
			g.add(l);
		}
	const dot = mesh(
		geo.get('sotDot', () => new THREE.CircleGeometry(0.17, 20).rotateX(-Math.PI / 2)),
		m.marker,
		-0.42,
		1.101,
		-0.95
	);
	g.add(dot);
	return g;
}

/**
 * GCT USB4085 receptacle, mounted on the bottom face. `fab` is the footprint's F.Fab box in local
 * coordinates: width across local X, length along local Z with the mouth at fab.minY.
 */
export function usbC(geo: Geo, m: Mats, fab: Bounds) {
	const g = new THREE.Group();
	const W = 8.94,
		H = 3.16,
		cx = (fab.minX + fab.maxX) / 2,
		front = fab.minY,
		back = fab.maxY,
		len = back - front,
		t = 0.25;
	const shellLen = Math.min(6.6, len);
	// stainless shell: a stadium tube from the mouth backwards
	const tube = geo.get('usbcTube', () => {
		const s = stadium(W, H);
		s.holes.push(stadium(W - 2 * t, H - 2 * t));
		const e = new THREE.ExtrudeGeometry(s, { depth: shellLen, bevelEnabled: false, curveSegments: 14 });
		return e;
	});
	// rear: moulded body, then a shell cap over it
	const rear = geo.get('usbcRear', () =>
		new THREE.ExtrudeGeometry(stadium(W - 0.1, H - 0.1), {
			depth: len - shellLen,
			bevelEnabled: true,
			bevelThickness: 0.12,
			bevelSize: 0.08,
			bevelSegments: 1,
			curveSegments: 14
		})
	);
	const inner = geo.get('usbcInner', () =>
		new THREE.ExtrudeGeometry(stadium(W - 2 * t, H - 2 * t), { depth: 0.2, bevelEnabled: false, curveSegments: 14 })
	);
	const tongue = geo.get('usbcTongue', () =>
		new THREE.ExtrudeGeometry(roundedRect(6.7, 0.7, 0.25), { depth: shellLen - 0.9, bevelEnabled: false, curveSegments: 4 })
	);
	const mouthRim = geo.get('usbcRim', () => {
		const s = stadium(W + 0.12, H + 0.12);
		s.holes.push(stadium(W - 2 * t - 0.2, H - 2 * t - 0.2));
		return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false, curveSegments: 14 });
	});

	// all of these are extruded along +Z from z = 0; place them from the mouth (local z = front)
	const body = new THREE.Group();
	body.position.set(cx, -H / 2, front);
	body.add(mesh(tube, m.metal));
	body.add(mesh(mouthRim, m.metal, 0, 0, -0.02));
	body.add(mesh(rear, m.metalDark, 0, 0, shellLen));
	body.add(mesh(inner, m.cavity, 0, 0, shellLen - 0.2));
	body.add(mesh(tongue, m.plastic, 0, 0, 0.9));
	g.add(body);
	// four shell legs run up through the board
	return g;
}

/**
 * Hirose UX20-MB-5P vertical Mini-B plug on the bottom face, pointing down.
 * Housing from the F.Fab box, 2.4 mm tall; trapezoid shell 6.7 x 3.0, 10.1 mm long, wide (contact) side
 * toward +Z (the side with the locating bosses).
 */
export function miniB(geo: Geo, m: Mats, fab: Bounds) {
	const g = new THREE.Group();
	const hw = fab.maxX - fab.minX,
		hd = fab.maxY - fab.minY,
		hcx = (fab.minX + fab.maxX) / 2,
		hcz = (fab.minY + fab.maxY) / 2;
	const housing = mesh(slab(geo, hw, 2.4, hd, 0.35, 0.12), m.plastic, hcx, -2.4, hcz);
	g.add(housing);

	const trap = (wide: number, narrow: number, depth: number, shoulder: number) => {
		const s = new THREE.Shape();
		const hwW = wide / 2,
			hwN = narrow / 2,
			hd2 = depth / 2;
		s.moveTo(-hwW, hd2);
		s.lineTo(hwW, hd2);
		s.lineTo(hwW, hd2 - shoulder);
		s.lineTo(hwN, -hd2);
		s.lineTo(-hwN, -hd2);
		s.lineTo(-hwW, hd2 - shoulder);
		s.closePath();
		return s;
	};
	const L = 10.1;
	const shell = geo.get('miniShell', () => {
		const e = new THREE.ExtrudeGeometry(trap(6.7, 5.1, 3.0, 1.2), {
			depth: L - 0.16,
			bevelEnabled: true,
			bevelThickness: 0.08,
			bevelSize: 0.06,
			bevelSegments: 1
		});
		// shape +Y (wide side) -> +Z, extrusion -> -Y (down)
		e.rotateX(Math.PI / 2);
		return e;
	});
	const scz = hcz + 0.1;
	const sh = mesh(shell, m.metal, hcx, -2.4 - 0.08, scz);
	g.add(sh);
	// the plug's open end: a dark cavity with the contact tongue
	const end = geo.get('miniEnd', () => {
		const e = new THREE.ShapeGeometry(trap(5.9, 4.5, 2.3, 0.95));
		e.rotateX(Math.PI / 2);
		return e;
	});
	g.add(mesh(end, m.cavity, hcx, -2.4 - L - 0.005, scz));
	const tongue = geo.get('miniTongue', () => {
		const e = new THREE.BoxGeometry(4.2, 0.12, 0.55);
		return e;
	});
	g.add(mesh(tongue, m.plastic, hcx, -2.4 - L + 0.05, scz + 0.45));
	// latch dimples on the wide face
	const dimple = geo.get('miniDimple', () => new THREE.BoxGeometry(0.8, 1.5, 0.1));
	for (const s of [-1, 1]) g.add(mesh(dimple, m.metalDark, hcx + s * 1.6, -2.4 - L + 2.6, scz + 1.5));
	return g;
}

/**
 * Pin tails and solder fillets at through-hole pads, as instanced meshes in board coordinates.
 * Tails run from below the bottom face to `protrude` mm above the top face; fillets are low cones on the
 * top (solder) side. sx / sz are the hole's size along X and Z (slots are longer one way).
 */
export function tails(
	geo: Geo,
	m: Mats,
	pins: { x: number; z: number; sx: number; sz: number }[],
	topY: number,
	protrude: number
) {
	const n = pins.length;
	const pinGeo = geo.get('tailPin', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 8).translate(0, 0.5, 0));
	const filletGeo = geo.get('tailFillet', () =>
		new THREE.CylinderGeometry(0.2, 0.5, 1, 14, 1, false).translate(0, 0.5, 0)
	);
	const pinsM = new THREE.InstancedMesh(pinGeo, m.tin, n);
	const filM = new THREE.InstancedMesh(filletGeo, m.tin, n);
	const o = new THREE.Object3D();
	pins.forEach((p, i) => {
		o.position.set(p.x, -0.6, p.z);
		o.scale.set(p.sx * 0.75, topY + protrude + 0.6, p.sz * 0.75);
		o.updateMatrix();
		pinsM.setMatrixAt(i, o.matrix);
		o.position.set(p.x, topY, p.z);
		o.scale.set(p.sx + 0.3, Math.max(0.12, protrude * 0.7), p.sz + 0.3);
		o.updateMatrix();
		filM.setMatrixAt(i, o.matrix);
	});
	pinsM.computeBoundingBox();
	pinsM.computeBoundingSphere();
	filM.computeBoundingBox();
	filM.computeBoundingSphere();
	return { pins: pinsM, fillets: filM };
}
