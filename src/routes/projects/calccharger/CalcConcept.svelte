<script lang="ts">
	/**
	 * "Where CalcCharger sits on the calculator" (Figure 3). Drawn inline (not as an <img>) so the paper,
	 * the calculator, the lines and the text take the page's colour tokens and follow the scheme,
	 * including the ?scheme= override, like CodeSplit. The same drawing as
	 * static/projects/calccharger/CalcCharger_concept.svg (scale: 10 px = 1 mm). Only the board's own
	 * colours (green mask, brown resistors, and the white and yellow marks on the board) stay fixed.
	 */
	let { alt }: { alt: string } = $props();
	const uid = $props.id();
</script>

<svg class="cc" viewBox="0 0 860 900" width="860" height="900" role="img" aria-label={alt}>
	<defs>
		<marker id="{uid}d" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"
			><path class="dimfill" d="M0,0 L10,5 L0,10 z" /></marker
		>
		<pattern id="{uid}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"
			><line class="hatch" x1="0" y1="0" x2="0" y2="6" /></pattern
		>
	</defs>
	<rect class="bg" width="860" height="900" />
	<text class="ink b" x="30" y="34" font-size="21">Where CalcCharger sits on the calculator</text>
	<text class="ink2" x="30" y="56" font-size="13"
		>To scale. I measured the port's far edge at 1 in from the right edge, so its center is about 21.7 mm in.</text
	>

	<!-- front view -->
	<text class="ink b" x="30" y="92" font-size="15">1. Front view of the calculator's top-right corner, screen facing you</text>
	<path class="body" d="M60,560 L60,330 L510,330 Q540,330 540,360 L540,560 Z" />
	<path class="edge" d="M60,330 L510,330 Q540,330 540,360 L540,560" />
	<line class="cut" x1="60" y1="330" x2="60" y2="560" />
	<rect class="screen" x="90" y="380" width="400" height="170" rx="8" />
	<text class="ink2" x="290" y="470" font-size="14" text-anchor="middle">screen</text>
	<rect class="recess" x="288" y="330" width="70" height="65" fill="url(#{uid}h)" />
	<rect class="pcb" x="277" y="253" width="261" height="12" />
	<rect class="chip" x="395" y="244" width="36" height="9" /><rect class="res" x="505" y="246" width="20" height="7" /><rect
		class="res"
		x="480"
		y="246"
		width="20"
		height="7"
	/>
	<rect class="plug" x="289" y="265" width="68" height="24" />
	<rect class="metal" x="291" y="289" width="64" height="106" />
	<line class="thin dash3" x1="291" y1="330" x2="355" y2="330" />
	<rect class="metal" x="448" y="268" width="92" height="32" rx="4" />
	<rect class="chip" x="534" y="276" width="6" height="16" />
	<rect class="cable" x="561" y="252" width="150" height="65" rx="14" />
	<path class="cord" d="M711,284 C760,284 780,284 830,284" />
	<text class="ink2" x="640" y="240" font-size="13" text-anchor="middle">USB-C cable</text>
	<line class="right" x1="540" y1="205" x2="540" y2="600" />
	<text class="ink" x="546" y="216" font-size="12">calculator's right edge</text>
	<line class="lead" x1="277" y1="259" x2="215" y2="235" /><text class="ink" x="110" y="232" font-size="13">PCB 26 x 11.3 mm</text>
	<line class="lead" x1="289" y1="277" x2="215" y2="283" /><text class="ink" x="112" y="288" font-size="13">J2 Mini-B plug</text>
	<line class="lead" x1="500" y1="300" x2="560" y2="344" /><text class="ink" x="564" y="350" font-size="13"
		>J1 USB-C (under the board)</text
	>
	<line class="lead" x1="413" y1="244" x2="413" y2="226" /><text class="ink" x="413" y="221" font-size="12" text-anchor="middle"
		>U1, C2</text
	>
	<line class="lead" x1="503" y1="246" x2="503" y2="226" /><text class="ink" x="503" y="221" font-size="12" text-anchor="middle"
		>R1, R2, C1</text
	>
	<line class="dim" x1="323" y1="590" x2="540" y2="590" marker-start="url(#{uid}d)" marker-end="url(#{uid}d)" />
	<line class="dim dash3" x1="323" y1="395" x2="323" y2="598" />
	<text class="dimtext" x="431" y="607" font-size="12" text-anchor="middle">21.7 mm to the port center</text>
	<line class="dim" x1="236" y1="330" x2="236" y2="243" marker-start="url(#{uid}d)" marker-end="url(#{uid}d)" />
	<line class="dim dash3" x1="226" y1="243" x2="277" y2="243" />
	<text class="dimtext b" x="228" y="312" font-size="13" text-anchor="end">~9 mm tall</text>

	<!-- top view -->
	<text class="ink b" x="30" y="627" font-size="15">2. Top view (looking down at the top edge)</text>
	<path class="body edge2" d="M60,700 L525,700 Q540,700 540,715 L540,812 Q540,827 525,827 L60,827" />
	<line class="cut" x1="60" y1="700" x2="60" y2="827" />
	<text class="ink2" x="68" y="716" font-size="12">back</text>
	<text class="ink2" x="68" y="820" font-size="12">screen side</text>
	<rect class="pcb top" x="277" y="702" width="261" height="113" rx="8" />
	<rect class="onboard" x="289" y="705" width="68" height="58" />
	<polygon class="j2" points="288,747 358,747 358,735 350,717 296,717 288,735" />
	<text class="white" x="323" y="737" font-size="12" text-anchor="middle">J2</text>
	<rect class="j1" x="448" y="719" width="92" height="90" />
	<text class="yellow" x="470" y="768" font-size="12" text-anchor="middle">J1</text>
	<rect class="chip" x="395" y="749" width="36" height="30" /><text class="onchip" x="413" y="768" font-size="12" text-anchor="middle"
		>U1</text
	>
	<rect class="res" x="397" y="786" width="32" height="14" />
	<rect class="res" x="496" y="733" width="32" height="14" /><rect class="res" x="496" y="757" width="32" height="14" /><rect
		class="res"
		x="496"
		y="781"
		width="32"
		height="14"
	/>
	<circle class="hole" cx="268" cy="732" r="4" />
	<line class="lead" x1="264" y1="735" x2="240" y2="760" /><text class="ink" x="236" y="770" font-size="12" text-anchor="end"
		>small hole stays uncovered</text
	>
	<rect class="ghost" x="561" y="702" width="150" height="123" rx="14" />
	<text class="ink" x="636" y="768" font-size="12" text-anchor="middle">cable plug</text>
	<line class="dim" x1="277" y1="850" x2="538" y2="850" marker-start="url(#{uid}d)" marker-end="url(#{uid}d)" />
	<text class="dimtext" x="407" y="868" font-size="12" text-anchor="middle">board 26.1 x 11.3 mm</text>
	<line class="dim" x1="45" y1="700" x2="45" y2="827" marker-start="url(#{uid}d)" marker-end="url(#{uid}d)" />
	<text class="dimtext" x="40" y="690" font-size="12">1/2 in thick</text>
	<text class="ink2" x="560" y="850" font-size="12">Port 1/8 in from the back. The board and the cable</text>
	<text class="ink2" x="560" y="866" font-size="12">plug both stay inside the calculator's thickness.</text>
</svg>

<style>
	.cc {
		display: block;
		width: 100%;
		max-width: 860px;
		height: auto;
		font-family: Helvetica, Arial, sans-serif;
	}
	.bg {
		fill: var(--paper);
	}
	.b {
		font-weight: bold;
	}
	.ink {
		fill: var(--ink);
	}
	.ink2 {
		fill: var(--ink-2);
	}

	/* the calculator */
	.body {
		fill: var(--paper-2);
	}
	.edge {
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 2;
	}
	.edge2 {
		stroke: var(--ink-2);
		stroke-width: 2;
	}
	.cut {
		stroke: var(--ink-2);
		stroke-dasharray: 6 6;
	}
	.screen {
		fill: color-mix(in srgb, var(--ink) 8%, var(--paper-2));
		stroke: var(--ink-2);
	}
	.recess {
		stroke: var(--ink-2);
		stroke-dasharray: 4 3;
	}
	.hatch {
		stroke: color-mix(in srgb, var(--ink) 25%, var(--paper));
		stroke-width: 2;
	}
	.hole {
		fill: var(--ink);
	}

	/* the board and its parts; the board's own colours are the same in both schemes */
	.pcb {
		fill: #2e7d32;
		stroke: #1b5e20;
	}
	.pcb.top {
		fill-opacity: 0.9;
		stroke-width: 2;
	}
	.res {
		fill: #8d6e63;
	}
	.chip {
		fill: color-mix(in srgb, var(--ink) 70%, var(--paper));
	}
	.onchip {
		fill: var(--paper);
	}
	.plug {
		fill: color-mix(in srgb, var(--ink) 80%, var(--paper));
	}
	.metal {
		fill: color-mix(in srgb, var(--ink) 28%, var(--paper));
		stroke: var(--ink-2);
	}
	.onboard {
		fill: none;
		stroke: #fff;
		stroke-width: 2;
		stroke-dasharray: 5 3;
	}
	.j2 {
		fill: #111;
		fill-opacity: 0.55;
		stroke: #fff;
	}
	.white {
		fill: #fff;
	}
	.j1 {
		fill: none;
		stroke: #ffeb3b;
		stroke-width: 2;
		stroke-dasharray: 6 3;
	}
	.yellow {
		fill: #ffeb3b;
	}

	/* the cable */
	.cable {
		fill: color-mix(in srgb, var(--ink) 75%, var(--paper));
	}
	.cord {
		fill: none;
		stroke: color-mix(in srgb, var(--ink) 75%, var(--paper));
		stroke-width: 12;
	}
	.ghost {
		fill: color-mix(in srgb, var(--ink) 75%, var(--paper));
		fill-opacity: 0.25;
		stroke: color-mix(in srgb, var(--ink) 75%, var(--paper));
		stroke-dasharray: 5 3;
	}

	/* leaders, the reference edge and the dimensions */
	.lead,
	.thin {
		stroke: var(--ink-2);
	}
	.dash3 {
		stroke-dasharray: 3 3;
	}
	.right {
		stroke: var(--ink);
		stroke-dasharray: 5 4;
	}
	.dim {
		stroke: var(--shock-text);
	}
	.dimfill,
	.dimtext {
		fill: var(--shock-text);
	}
</style>
