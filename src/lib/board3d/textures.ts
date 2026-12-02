/**
 * Paints the Gerber layers (vector ops from tools/extract.mjs) into canvases at runtime, so the board
 * faces are sharp at any size and follow the page scheme. Canvases are in KiCad orientation (x right,
 * y down, seen from the top) for both sides; the bottom face shows its canvas mirrored, as a real board does.
 */
import type { BoardData, LayerName, LayerOp, LayerSet } from './data';
import type { Palette } from './palette';

type Canvas = HTMLCanvasElement;

export type Painter = {
	w: number;
	h: number;
	pxPerMm: number;
	/** assembled faces: colour map plus a roughness (G) / metalness (B) map */
	face(side: 'F' | 'B'): { color: Canvas; orm: Canvas };
	/** one separated layer for the exploded view */
	sheet(kind: SheetKind): Canvas;
	dispose(): void;
};

export type SheetKind = 'F.Silk' | 'F.Mask' | 'F.Cu' | 'B.Cu' | 'B.Mask';

export function createPainter(board: BoardData, set: LayerSet, pal: Palette, pxPerMm: number): Painter {
	const b = set.bounds;
	const w = Math.max(2, Math.round((b.maxX - b.minX) * pxPerMm));
	const h = Math.max(2, Math.round((b.maxY - b.minY) * pxPerMm));
	const sx = w / (b.maxX - b.minX);
	const sy = h / (b.maxY - b.minY);
	const made: Canvas[] = [];

	const paths = new Map<string, Path2D>();
	const path = (d: string) => {
		let p = paths.get(d);
		if (!p) paths.set(d, (p = new Path2D(d)));
		return p;
	};

	const outline = new Path2D();
	board.outline.forEach(([x, y], i) => (i ? outline.lineTo(x, y) : outline.moveTo(x, y)));
	outline.closePath();

	const holes = new Path2D();
	for (const hl of board.holes) {
		const r = hl.d / 2;
		if (hl.x2 === undefined || hl.y2 === undefined) {
			holes.moveTo(hl.x + r, hl.y);
			holes.arc(hl.x, hl.y, r, 0, Math.PI * 2);
		} else {
			// slot: a stroke would be easier, but a filled stadium keeps one path
			const a = Math.atan2(hl.y2 - hl.y, hl.x2 - hl.x);
			holes.moveTo(hl.x + r * Math.cos(a + Math.PI / 2), hl.y + r * Math.sin(a + Math.PI / 2));
			holes.arc(hl.x, hl.y, r, a + Math.PI / 2, a + (Math.PI * 3) / 2);
			holes.arc(hl.x2, hl.y2, r, a - Math.PI / 2, a + Math.PI / 2);
			holes.closePath();
		}
	}

	function canvas(): [Canvas, CanvasRenderingContext2D] {
		const c = document.createElement('canvas');
		c.width = w;
		c.height = h;
		const ctx = c.getContext('2d')!;
		ctx.setTransform(sx, 0, 0, sy, -b.minX * sx, -b.minY * sy);
		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';
		made.push(c);
		return [c, ctx];
	}
	const identity = (ctx: CanvasRenderingContext2D, fn: () => void) => {
		ctx.save();
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		fn();
		ctx.restore();
	};

	/** One Gerber layer in a single colour on transparent, honouring clear polarity. */
	function layer(name: LayerName, color: string): Canvas {
		const [c, ctx] = canvas();
		const ops: LayerOp[] = set.layers[name] ?? [];
		ctx.fillStyle = color;
		ctx.strokeStyle = color;
		for (const [pol, kind, width, d] of ops) {
			ctx.globalCompositeOperation = pol ? 'destination-out' : 'source-over';
			const p = path(d);
			if (kind !== 's') ctx.fill(p);
			if (kind !== 'f') {
				ctx.lineWidth = Math.max(width, 0.0001);
				ctx.stroke(p);
			}
		}
		ctx.globalCompositeOperation = 'source-over';
		return c;
	}
	/** Recolour every opaque pixel of `c` (keeps its alpha). */
	function tint(c: Canvas, color: string) {
		const ctx = c.getContext('2d')!;
		identity(ctx, () => {
			ctx.globalCompositeOperation = 'source-in';
			ctx.fillStyle = color;
			ctx.fillRect(0, 0, w, h);
		});
		return c;
	}
	/** Keep only the part of `c` that is also covered by `m`. */
	function intersect(c: Canvas, m: Canvas) {
		const ctx = c.getContext('2d')!;
		identity(ctx, () => {
			ctx.globalCompositeOperation = 'destination-in';
			ctx.drawImage(m, 0, 0);
		});
		return c;
	}
	function drop(...cs: Canvas[]) {
		for (const c of cs) {
			c.width = c.height = 0;
			const i = made.indexOf(c);
			if (i >= 0) made.splice(i, 1);
		}
	}

	function face(side: 'F' | 'B') {
		const cu = layer(`${side}.Cu`, pal.maskCopper);
		const open = layer(`${side}.Mask`, '#000');
		const pads = intersect(layer(`${side}.Cu`, pal.pad), open);
		const silk = layer(`${side}.Silk`, pal.silk);

		const [color, ctx] = canvas();
		ctx.save();
		ctx.clip(outline);
		ctx.fillStyle = pal.mask;
		ctx.fill(outline);
		identity(ctx, () => {
			ctx.drawImage(cu, 0, 0);
			// mask openings over bare laminate show the core colour
			ctx.drawImage(tint(open, pal.core), 0, 0);
			ctx.drawImage(pads, 0, 0);
			ctx.drawImage(silk, 0, 0);
		});
		ctx.fillStyle = pal.hole;
		ctx.fill(holes);
		ctx.restore();

		// roughness in G, metalness in B (three.js convention); pads are shiny metal, mask is satin
		const [orm, octx] = canvas();
		identity(octx, () => {
			octx.fillStyle = 'rgb(255,120,0)';
			octx.fillRect(0, 0, w, h);
			octx.drawImage(tint(pads, 'rgb(255,70,255)'), 0, 0);
			octx.drawImage(tint(silk, 'rgb(255,190,0)'), 0, 0);
		});
		drop(cu, open, pads, silk);
		return { color, orm };
	}

	function sheet(kind: SheetKind): Canvas {
		if (kind === 'F.Cu' || kind === 'B.Cu') return layer(kind, pal.copper);
		if (kind === 'F.Silk') {
			// on its own the white silk would vanish on a light page: give it a hairline keyline
			const [c, ctx] = canvas();
			const halo = layer('F.Silk', pal.line);
			const silk = layer('F.Silk', pal.silk);
			identity(ctx, () => {
				const r = Math.max(1, Math.round(pxPerMm * 0.05));
				for (const [dx, dy] of [[-r, 0], [r, 0], [0, -r], [0, r], [-r, -r], [r, r], [-r, r], [r, -r]]) ctx.drawImage(halo, dx, dy);
				ctx.drawImage(silk, 0, 0);
			});
			drop(halo, silk);
			return c;
		}
		// mask sheets: solid mask with the openings cut out; the bottom one also carries B.Silk
		const side = kind === 'F.Mask' ? 'F' : 'B';
		const open = layer(`${side}.Mask`, '#000');
		const [c, ctx] = canvas();
		ctx.fillStyle = pal.mask;
		ctx.fill(outline);
		identity(ctx, () => {
			ctx.globalCompositeOperation = 'destination-out';
			ctx.drawImage(open, 0, 0);
			ctx.globalCompositeOperation = 'source-over';
		});
		if (side === 'B') {
			const silk = layer('B.Silk', pal.silk);
			identity(ctx, () => ctx.drawImage(silk, 0, 0));
			drop(silk);
		}
		drop(open);
		return c;
	}

	return {
		w,
		h,
		pxPerMm,
		face,
		sheet,
		dispose() {
			drop(...made.slice());
			paths.clear();
		}
	};
}
