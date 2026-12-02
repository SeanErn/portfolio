/**
 * Colours for the board in each page scheme. The page backgrounds these were tuned on:
 * light paper #eceee8 (ink #0f1712, copper #9a6b17), dark paper #101712 (ink #e8e5d8, copper #d5a347).
 * The board colours match the gerber face textures in assets/face-*.png (mask #14582c at 80% over
 * FR-4 #4a4428 or copper #d29a58, finish #d9b866, silk #f3f3ec), so the exploded sheets read as the
 * same board. A host can pass a partial override through the component's `palette` prop.
 */
export type Scheme = 'light' | 'dark';

export type Palette = {
	/** solder mask over bare laminate */
	mask: string;
	/** solder mask over copper (traces and pours read slightly lighter) */
	maskCopper: string;
	/** exposed pad finish */
	pad: string;
	/** copper on the separated copper sheets */
	copper: string;
	silk: string;
	/** FR-4 core faces and edge */
	core: string;
	coreEdge: string;
	hole: string;
	/** stainless and nickel connector shells */
	metal: string;
	metalDark: string;
	plastic: string;
	cavity: string;
	ceramic: string;
	resistor: string;
	tin: string;
	/** hairline outlines of the separated layers */
	line: string;
	lineOpacity: number;
	/** label text, rule, and the code part of each label */
	label: string;
	labelMuted: string;
	labelAccent: string;
	/** lights */
	envIntensity: number;
	key: number;
	fill: number;
	rim: number;
	rimColor: string;
	exposure: number;
};

const light: Palette = {
	mask: '#1f542b',
	maskCopper: '#3a6535',
	pad: '#d9b866',
	copper: '#d29a58',
	silk: '#f3f3ec',
	core: '#bba977',
	coreEdge: '#a39066',
	hole: '#0f1712',
	metal: '#c9ccce',
	metalDark: '#8c9093',
	plastic: '#1c201d',
	cavity: '#0b0e0c',
	ceramic: '#a88a62',
	resistor: '#17191a',
	tin: '#d6d8d6',
	line: '#0f1712',
	lineOpacity: 0.35,
	label: '#0f1712',
	labelMuted: '#4c5650',
	labelAccent: '#9a6b17',
	envIntensity: 0.75,
	key: 1.7,
	fill: 0.55,
	rim: 0.5,
	rimColor: '#fff6e6',
	exposure: 1.0
};

const dark: Palette = {
	mask: '#1f542b',
	maskCopper: '#3a6535',
	pad: '#d9b866',
	copper: '#d29a58',
	silk: '#f3f3ec',
	core: '#ac9b6c',
	coreEdge: '#97875e',
	hole: '#050806',
	metal: '#d3d6d8',
	metalDark: '#9a9ea1',
	plastic: '#2a2f2b',
	cavity: '#070908',
	ceramic: '#b39670',
	resistor: '#25282a',
	tin: '#dfe1df',
	line: '#e8e5d8',
	lineOpacity: 0.4,
	label: '#e8e5d8',
	labelMuted: '#a7ab9f',
	labelAccent: '#d5a347',
	envIntensity: 0.85,
	key: 1.9,
	fill: 0.6,
	rim: 1.4,
	rimColor: '#d5a347',
	exposure: 1.08
};

export const palettes: Record<Scheme, Palette> = { light, dark };

export function paletteFor(scheme: Scheme, override?: Partial<Palette>): Palette {
	return { ...palettes[scheme], ...override };
}
