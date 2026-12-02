/**
 * Board data written by tools/extract.mjs from the KiCad project (.kicad_pcb, Gerbers, drills).
 * Everything is in KiCad millimetres: x right, y down, as seen from the top of the board.
 */
import boardJson from './assets/board.json';

export type Bounds = { minX: number; minY: number; maxX: number; maxY: number };

export type Pad = {
	num: string;
	type: string;
	shape: string;
	/** board position */
	x: number;
	y: number;
	/** position inside the footprint (already flipped for bottom-side parts, as KiCad stores it) */
	lx: number;
	ly: number;
	rot: number;
	w: number;
	h: number;
	drill: [number, number] | null;
};

export type Footprint = {
	ref: string;
	value: string;
	lib: string;
	x: number;
	y: number;
	/** degrees, counter-clockwise as seen from the top */
	rot: number;
	side: 'top' | 'bottom';
	courtyard: Bounds | null;
	fab: Bounds | null;
	pads: Pad[];
};

export type Hole = { x: number; y: number; d: number; plated: boolean; x2?: number; y2?: number };

export type BoardData = {
	source: string;
	thickness: number;
	bounds: Bounds;
	origin: { x: number; y: number };
	outline: [number, number][];
	footprints: Footprint[];
	vias: { x: number; y: number; size: number; drill: number }[];
	holes: Hole[];
};

/**
 * One Gerber drawing op: [polarity (0 dark, 1 clear), kind, width, path].
 * kind: 'f' fill, 's' round stroke of `width`, 'b' fill plus round stroke (rounded-corner pads).
 * The path is SVG path data in KiCad mm, ready for Path2D.
 */
export type LayerOp = [0 | 1, 'f' | 's' | 'b', number, string];
export type LayerName = 'F.Cu' | 'B.Cu' | 'F.Mask' | 'B.Mask' | 'F.Silk' | 'B.Silk';
export type LayerSet = { bounds: Bounds; layers: Partial<Record<LayerName, LayerOp[]>> };

/** A part callout on the 3D board: its reference, a short name and the one-line note it grows when picked. */
export type Callout = { ref: string; name: string; note: string };

export const board = boardJson as unknown as BoardData;

export const footprint = (ref: string) => board.footprints.find((f) => f.ref === ref);
