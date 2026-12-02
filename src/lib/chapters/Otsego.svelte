<script lang="ts">
	/**
	 * U5 · Otsego Public Schools — the USB keystroke tool. Timings are in vh scrolled (of LEN):
	 *
	 *     4–57.5   the setup screen up close, typed BY HAND (slow, ×1)
	 *    59.5      the keystroke box switches to the Arduino HID tool
	 *  61.5–77     the tool finishes enrollment almost instantly (×12) → "Enrolled"
	 *    83–85     the setup screen fades out
	 *    85–87     the charging cart, heading, counter and facts fade in
	 *    87–106    the cart fills fast, each charge LED lights
	 *   107–137    zoom out to a yard of carts filling; counter → 2,200+, then holds
	 *
	 * The Chromebook is built from DOM planes with CSS 3D transforms (no WebGL). Every frame is a pure
	 * function of p and the stage size. Keystrokes, asset ID, timings and carts are illustrative.
	 */
	import Pinned from '../kit/Pinned.svelte';
	import ChapterHead from '../kit/ChapterHead.svelte';
	import { chapters, otsego as data } from '../content';
	import { clamp, seg, lerp, ease } from '../kit/motion';

	const ref = chapters.find((c) => c.id === 'otsego')!.ref;
	const { devices: N, schools: S, weeks: WEEKS, team: TEAM, speedup: X } = data.stats;
	const fmt = (n: number) => n.toLocaleString('en-US');

	const LEN = 157; // vh of scroll the chapter pins for
	const v = (vh: number) => vh / LEN; // a point on the timeline, given in vh scrolled

	let sw = $state(1440);
	let sh = $state(900);
	let headH = $state(110); // measured chapter heading and counter (mobile stacks them above the scene)
	let countH = $state(40);

	// ── Model (px, model space; hinge line at y = 0, base extends toward the viewer) ──────────────
	const W = 1000; // width
	const H = 640; // lid height
	const D = 660; // base depth
	const TB = 30; // base thickness
	const TL = 14; // lid thickness
	const SW = 948; // screen
	const SH = 570;
	const OPEN = 16; // lid leans back 16° past vertical
	const R_SCREEN = 40 + SH / 2; // hinge → screen centre along the lid

	// ── The keystroke script (illustrative) ────────────────────────────────────────────────────────
	const EMAIL = 'enroll@otsegops.org';
	const ASSET = 'A-04187';
	const LOC = 'School 3';
	type Ev = { key: string; w: number; step?: number; field?: 'email' | 'pass' | 'asset' | 'loc'; wait?: boolean };
	const EVENTS: Ev[] = [
		{ key: 'Ctrl+Alt+E', w: 3, step: 1 },
		...[...EMAIL].map((c): Ev => ({ key: c, w: 1, field: 'email' })),
		{ key: 'Enter', w: 2, step: 2 },
		...Array.from({ length: 10 }, (): Ev => ({ key: '•', w: 1, field: 'pass' })),
		{ key: 'Enter', w: 2, step: 3 },
		{ key: '', w: 12, step: 4, wait: true },
		...[...ASSET].map((c): Ev => ({ key: c, w: 1, field: 'asset' })),
		{ key: 'Tab', w: 1.5 },
		...[...LOC].map((c): Ev => ({ key: c, w: 1, field: 'loc' })),
		{ key: 'Enter', w: 3, step: 5 }
	];
	const TOTAL_W = EVENTS.reduce((s, e) => s + e.w, 0);
	/** Weight typed by hand before the tool takes over: through the first Enter (email done). */
	const KM = 3 + EMAIL.length + 2;
	const TOOL_ON = v(59.5);
	const TOOL_A = v(61.5);
	const TOOL_B = v(77);
	const HAND_DONE = 3; // devices enrolled by hand, already in the cart (illustrative)

	function setup(p: number) {
		const k = p < TOOL_A ? KM * seg(p, v(4), v(57.5)) : KM + (TOTAL_W - KM) * seg(p, TOOL_A, TOOL_B);
		const st = { step: 0, email: '', pass: '', asset: '', loc: '', focus: 'email', wait: 0, keys: [] as string[] };
		let acc = 0;
		for (const e of EVENTS) {
			if (e.wait) {
				if (k > acc) st.wait = clamp((k - acc) / e.w);
				if (k < acc + e.w) break;
				acc += e.w;
				if (e.step !== undefined) st.step = e.step;
				st.focus = 'asset';
				continue;
			}
			acc += e.w;
			if (k < acc) break;
			if (e.step !== undefined) st.step = e.step;
			if (e.field) st[e.field] += e.key;
			if (e.key === 'Tab') st.focus = 'loc';
			if (e.field === 'pass' || e.step === 2) st.focus = 'pass';
			st.keys.push(e.key);
		}
		return st;
	}
	const TITLES = ['Welcome', 'Enterprise enrollment', 'Enterprise enrollment', 'Enrolling device', 'Device details', 'Enrolled'];
	const SUBS = [
		'Let’s get this device set up.',
		'This device will be managed by your organization. Sign in with an enrollment account.',
		`Signing in as ${EMAIL}`,
		'Applying your organization’s policies. This can take a minute.',
		'Saved with the device record: the asset ID on its tag, and where it lives.',
		'This device is managed by your organization.'
	];

	// ── Layout ──────────────────────────────────────────────────────────────────────────────────
	const HEAD_TOP_M = 56; // .head's top on mobile (see the stylesheet)
	const CHROME = 48; // the site's fixed header; the setup screen stays below it
	const NARROW = 560; // screen design px shown across a phone (its sides crop; .narrow keeps the content inside)

	function layout(w: number, h: number, headH: number, countH: number) {
		const mobile = w < 821;
		// setup close-up: fill the stage below the header, but never crop the screen's width (its buttons
		// sit at the edges). Phones zoom past that and lay the screen out for its visible middle instead.
		const fit = (h - CHROME) / SH;
		const sA = mobile ? Math.min(w / NARROW, fit) : Math.min(Math.max(w / SW, h / SH) * 1.02, w / SW, fit);
		const screenY = Math.max(mobile ? h * 0.42 : h / 2, CHROME + (SH * sA) / 2); // screen centre
		// desktop: the keystroke box sits on the screen's footer row, between the dots and the buttons
		// (46 design px up from the screen's bottom edge: its 26px padding + half a button)
		const keysY = h - (screenY + (SH * sA) / 2 - 46 * sA);
		const keysK = Math.max(1, sA / 1.5);
		// mobile: the counter row sits under the heading, and the carts fill the band below both
		const countTop = HEAD_TOP_M + headH + 8;
		const band = mobile ? countTop + countH + 14 : 232; // top of the clip the carts are drawn in
		const cw = mobile ? w * 0.9 : Math.min(w * 0.44, h * 0.75);
		const cart = { cx: mobile ? w / 2 : w * 0.6, cy: mobile ? (band + h - 150) / 2 - 12 : h * 0.53, w: cw, k: cw / 600 };
		// the yard of carts revealed by the final zoom-out (cart 1 sits in the middle cell)
		const cols = mobile ? 3 : 9;
		const rows = 5;
		const pitchX = cw * 1.16;
		const pitchY = cw * 0.6 * 1.3;
		const area = mobile
			? { x: w / 2, y: (band + h - 150) / 2, w: w - 32, h: h - 150 - band - 24 }
			: { x: (w + (w > 820 ? 88 : 16)) / 2 - 22, y: h * 0.57, w: w - 160, h: h * 0.56 };
		const zf = Math.min(area.w / (cols * pitchX), area.h / (rows * pitchY));
		const yard = { cols, rows, pitchX, pitchY, area, zf };
		return { mobile, sA, screenY, keysY, keysK, countTop, band, cart, yard };
	}

	/** The Chromebook, face-on with its screen centred at (w / 2, screenY) (pivot at the screen's centre). */
	function rigCss(L: ReturnType<typeof layout>, w: number) {
		const a = (OPEN * Math.PI) / 180;
		return `translate(${w / 2}px, ${L.screenY.toFixed(2)}px) scale(${L.sA.toFixed(4)}) rotateX(${-OPEN}deg) translate3d(0px, ${(R_SCREEN * Math.cos(a)).toFixed(2)}px, ${(R_SCREEN * Math.sin(a)).toFixed(2)}px)`;
	}

	// ── Cart: 2 shelves × 15 slots (svg units, viewBox 600 × 360) ──────────────────────────────
	const COLS = 15;
	const SLOTS = Array.from({ length: COLS * 2 }, (_, i) => ({ i, r: Math.floor(i / COLS), c: i % COLS }));
	const slotX = (c: number) => 30 + c * 36;
	const shelfY = (r: number) => (r === 0 ? 50 : 200);
	/** Slots 0..2 hold the hand-enrolled devices, the rest fill fast. */
	const slabIn = (p: number, i: number) =>
		i < HAND_DONE ? 1 : ease(seg(p, v(87 + (i - HAND_DONE) * 0.61), v(90.45 + (i - HAND_DONE) * 0.61)));
	const ZOOM_A = v(106.7);
	const ZOOM_B = v(131.4);
	const DONE = v(137.1);

	/** Other carts in the yard: start filling by distance from cart 1. */
	function yardCarts(cols: number, rows: number) {
		const cc = (cols - 1) / 2, rc = (rows - 1) / 2;
		const list = [];
		for (let r = 0; r < rows; r++)
			for (let c = 0; c < cols; c++) {
				if (c === cc && r === rc) continue;
				list.push({ c: c - cc, r: r - rc, d: Math.hypot(c - cc, (r - rc) * 1.4) });
			}
		const max = Math.max(...list.map((x) => x.d));
		return list.map((x) => ({ ...x, a: ZOOM_A + v(1.9 + (x.d / max) * 19) }));
	}
	const YARD_D = yardCarts(9, 5);
	const YARD_M = yardCarts(3, 5);
	function slabPath(n: number) {
		let d = '';
		for (let i = 0; i < n; i++) {
			const x = slotX(i % COLS) + 7, y = shelfY(Math.floor(i / COLS));
			d += `M${x} ${y}h22v108h-22Z`;
		}
		return d;
	}
	function ledPath(n: number) {
		let d = '';
		for (let i = 0; i < n; i++) {
			const x = slotX(i % COLS) + 18, y = shelfY(Math.floor(i / COLS)) + 119;
			d += `M${x - 3.2} ${y}a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0`;
		}
		return d;
	}

	const devicesAt = (p: number, plugged: number) => (p < ZOOM_A ? plugged : lerp(30, N, seg(p, ZOOM_A, DONE) ** 1.3));

	// Keyboard keys on the deck (static)
	const KEYS = Array.from({ length: 5 }, (_, r) =>
		Array.from({ length: 13 }, (_, c) => ({ x: 120 + c * 60, y: 70 + r * 58, w: r === 4 && c === 6 ? 52 : 52 }))
	).flat();

	const facts = [
		{ v: '2,200+', k: 'Chromebooks deployed' },
		{ v: String(S), k: 'schools' },
		{ v: String(WEEKS), k: 'weeks' },
		{ v: String(TEAM), k: 'person IT team' },
		{ v: `${X}×`, k: 'faster enrollment, Arduino keystroke tool' },
		{ v: 'All', k: 'asset-tagged + logged to inventory DB' }
	];
</script>

{#snippet cartFrame()}
	<rect x="12" y="22" width="576" height="312" class="frame" />
	<line x1="12" x2="588" y1="40" y2="40" class="thin" />
	<rect x="588" y="80" width="8" height="160" class="frame" />
	{#each [0, 1] as row}
		{#each Array(COLS + 1) as _, c}
			<line x1={slotX(c)} x2={slotX(c)} y1={shelfY(row) + 14} y2={shelfY(row) + 112} class="thin" />
		{/each}
		<rect x="22" y={shelfY(row) + 112} width="556" height="14" class="floor" />
	{/each}
	<circle cx="70" cy="344" r="12" class="frame" />
	<circle cx="530" cy="344" r="12" class="frame" />
{/snippet}

<div class="chapter" id="otsego" data-chapter="otsego">
	<Pinned length={LEN}>
		{#snippet children(p)}
			{@const L = layout(sw, sh, headH, countH)}
			{@const st = setup(p)}
			{@const outO = ease(seg(p, v(83), v(85)))}
			{@const cutO = ease(seg(p, v(85), v(87)))}
			{@const keysO = 1 - ease(seg(p, v(77), v(82.7)))}
			{@const tool = p >= TOOL_ON}
			{@const yz = ease(seg(p, ZOOM_A, ZOOM_B))}
			{@const Y = L.yard}
			{@const ys = lerp(1, Y.zf, yz)}
			{@const plugged = SLOTS.filter((sl) => slabIn(p, sl.i) > 0.97).length}
			{@const n = devicesAt(p, plugged)}
			<div class="stage" bind:clientWidth={sw} bind:clientHeight={sh}>
				<!-- the Chromebook -->
				<div class="scene" style:opacity={1 - outO} aria-hidden="true">
					<div class="rig" style:transform={rigCss(L, sw)}>
						<!-- base -->
						<div class="face deck" style:width="{W}px" style:height="{D}px" style:transform="translate3d({-W / 2}px, 0px, 0px) rotateX(90deg)">
							<svg viewBox="0 0 {W} {D}" width={W} height={D}>
								<rect x="100" y="56" width="800" height="306" class="kb" />
								{#each KEYS as key}
									<rect x={key.x} y={key.y} width={key.w} height="46" rx="5" class="key" />
								{/each}
								<rect x="380" y="410" width="240" height="190" rx="10" class="kb" />
							</svg>
						</div>
						<div class="face edge" style:width="{W}px" style:height="{TB}px" style:transform="translate3d({-W / 2}px, 0px, {D}px)"></div>

						<!-- lid, hinged at y = 0 -->
						<div class="lid" style:transform="rotateX({OPEN}deg)">
							<div class="face bezel" style:width="{W}px" style:height="{H}px" style:transform="translate3d({-W / 2}px, {-H}px, 0px)">
								<div class="screen" class:narrow={L.mobile} style:width="{SW}px" style:height="{SH}px" style:--inset="{(SW - NARROW) / 2 + 20}px">
									<p class="bar mono"><span>Device setup</span><span>Network · connected</span></p>
									<div class="body">
										<div class="col">
											{#if st.step === 5}
												<svg class="ico ok" viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" /><path d="M19 33l9 9 18-20" /></svg>
											{:else}
												<svg class="ico" viewBox="0 0 64 64"><path d="M8 56V26L32 10l24 16v30M8 56h48M24 56V38h16v18" /></svg>
											{/if}
											<h3 class:done={st.step === 5}>{TITLES[st.step]}</h3>
											<p class="sub">{SUBS[st.step]}</p>
										</div>
										<div class="col fields">
											{#if st.step === 0}
												<div class="row"><span class="mono">Language</span><b>English (US)</b></div>
												<div class="row"><span class="mono">Keyboard</span><b>US</b></div>
												<div class="row"><span class="mono">Network</span><b>Connected</b></div>
											{:else if st.step === 1}
												<span class="mono lbl">Email</span>
												<div class="input focus">{st.email}<i class="caret"></i></div>
											{:else if st.step === 2}
												<span class="mono lbl">Password</span>
												<div class="input focus">{st.pass}<i class="caret"></i></div>
											{:else if st.step === 3}
												<div class="progress"><i style:transform="scaleX({st.wait})"></i></div>
												<p class="mono small">Enrolling · {Math.round(st.wait * 100)}%</p>
											{:else if st.step === 4}
												<span class="mono lbl">Asset ID</span>
												<div class="input" class:focus={st.focus === 'asset'}>{st.asset}{#if st.focus === 'asset'}<i class="caret"></i>{/if}</div>
												<span class="mono lbl">Location</span>
												<div class="input" class:focus={st.focus === 'loc'}>{st.loc}{#if st.focus === 'loc'}<i class="caret"></i>{/if}</div>
											{:else}
												<div class="row"><span class="mono">Asset ID</span><b>{ASSET}</b></div>
												<div class="row"><span class="mono">Location</span><b>{LOC}</b></div>
												<div class="row"><span class="mono">Status</span><b class="hot">Managed</b></div>
											{/if}
										</div>
									</div>
									<div class="foot">
										<span class="dots">{#each Array(6) as _, i}<i class:on={i <= st.step}></i>{/each}</span>
										<span class="btns"><span class="btn">Back</span><span class="btn primary">{st.step === 0 ? 'Get started' : st.step === 5 ? 'Done' : 'Next'}</span></span>
									</div>
								</div>
							</div>
							<div class="face edge" style:width="{W}px" style:height="{TL}px" style:transform="translate3d({-W / 2}px, {-H}px, 0px) rotateX(-90deg)"></div>
						</div>
					</div>
				</div>

				<!-- carts: cart 1 up close, then the yard (clipped between the heading and the facts) -->
				<div class="yardclip" style:--band="{L.band}px"><div class="yardin">
				<div
					class="yard"
					style:transform="translate({lerp(L.cart.cx, Y.area.x, yz)}px, {lerp(L.cart.cy, Y.area.y, yz)}px) scale({ys}) translate({-L.cart.cx}px, {-L.cart.cy}px)"
				>
					{#each L.mobile ? YARD_M : YARD_D as yc}
						{@const nf = Math.floor(30 * seg(p, yc.a, yc.a + v(9.5)))}
						<svg
							class="cart other"
							viewBox="0 0 600 360"
							style:width="{L.cart.w}px"
							style:opacity={ease(seg(p, ZOOM_A - v(1.9), ZOOM_A + v(9.5)))}
							style:transform="translate({L.cart.cx - L.cart.w / 2 + yc.c * Y.pitchX}px, {L.cart.cy - L.cart.w * 0.3 + yc.r * Y.pitchY}px)"
							aria-hidden="true"
						>
							{@render cartFrame()}
							<path d={slabPath(nf)} class="slab" />
							<path d={ledPath(nf)} class="led on" />
						</svg>
					{/each}
					<figure
						class="cart"
						style:opacity={cutO}
						style:width="{L.cart.w}px"
						style:transform="translate({L.cart.cx - L.cart.w / 2}px, {L.cart.cy - L.cart.w * 0.3}px)"
						aria-label="Charging cart filling with Chromebooks"
					>
						<svg viewBox="0 0 600 360">
							{@render cartFrame()}
							{#each SLOTS as sl}
								{@const e = slabIn(p, sl.i)}
								<circle cx={slotX(sl.c) + 18} cy={shelfY(sl.r) + 119} r="3.2" class="led" class:on={e > 0.97} />
								{#if e > 0}
									<g transform="translate(0 {(1 - e) * -150})" opacity={Math.min(1, e * 2)}>
										<rect x={slotX(sl.c) + 7} y={shelfY(sl.r)} width="22" height="108" rx="2" class="slab" />
										<line x1={slotX(sl.c) + 12} x2={slotX(sl.c) + 12} y1={shelfY(sl.r) + 4} y2={shelfY(sl.r) + 104} class="thin" />
									</g>
								{/if}
							{/each}
						</svg>
						<figcaption class="mono" style:opacity={1 - yz}>
							<span>Charging cart · {String(plugged).padStart(2, '0')}/30 plugged in</span>
						</figcaption>
					</figure>
				</div>
				</div></div>

				<!-- copy layer -->
				<div class="copy">
					<div class="head" style:opacity={cutO} bind:clientHeight={headH}>
						<ChapterHead {ref} org={data.org} role={data.role} when={data.when} where={data.where} compact />
					</div>

					<div class="count" style:opacity={cutO} style:top={L.mobile ? `${L.countTop}px` : null} bind:clientHeight={countH}>
						<p class="mono lab">Devices enrolled <b class="rate">×{X} HID tool</b></p>
						<p class="big">{p >= DONE ? '2,200+' : fmt(Math.floor(n))}</p>
					</div>

					<div class="keys" style:opacity={keysO} style:--kb="{L.keysY}px" style:--ks={L.keysK}>
						<p class="mono lab"><b class:hot={tool}>{tool ? `Arduino HID tool ×${X}` : 'Typed by hand ×1'}</b></p>
						<p class="caps">
							{#each st.keys.slice(-6) as key, i (st.keys.length - st.keys.slice(-6).length + i)}
								<kbd class:now={i === Math.min(6, st.keys.length) - 1}>{key === ' ' ? 'Space' : key}</kbd>
							{:else}
								<kbd class="idle">—</kbd>
							{/each}
						</p>
					</div>

					<dl class="facts" style:opacity={cutO}>
						{#each facts as f}
							<div><dt>{f.v}</dt><dd class="mono">{f.k}</dd></div>
						{/each}
					</dl>
				</div>
			</div>
		{/snippet}
	</Pinned>
</div>

<style>
	.stage {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
	}

	/* ── 3D Chromebook ── */
	.scene {
		position: absolute;
		inset: 0;
		perspective: 2400px;
		perspective-origin: 50% 50%;
		pointer-events: none;
	}
	.rig,
	.lid {
		position: absolute;
		left: 0;
		top: 0;
		width: 0;
		height: 0;
		transform-style: preserve-3d;
		transform-origin: 0 0;
	}
	.face {
		position: absolute;
		left: 0;
		top: 0;
		transform-origin: 0 0;
		backface-visibility: hidden;
		border: 2px solid var(--ink);
	}
	.edge {
		backface-visibility: visible;
		background: var(--paper-2);
	}
	.deck {
		background: var(--paper-2);
		border-radius: 0 0 18px 18px;
		backface-visibility: visible;
	}
	.deck svg {
		display: block;
	}
	.kb {
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 1.5;
	}
	.key {
		fill: var(--paper);
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.bezel {
		background: var(--paper-2);
		border-radius: 18px 18px 4px 4px;
	}

	/* ── setup screen (948 × 570 design px) ── */
	.screen {
		position: absolute;
		left: 24px;
		top: 26px;
		background: var(--paper);
		border: 2px solid var(--ink);
		display: grid;
		grid-template-rows: auto 1fr auto;
		padding: 22px 34px 26px;
		color: var(--ink);
		overflow: hidden;
	}
	.bar {
		display: flex;
		justify-content: space-between;
		font-size: 13px;
		color: var(--ink-2);
	}
	.body {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 56px;
		align-items: start;
		padding: 46px 110px 0 120px;
	}
	.col {
		min-width: 0;
	}
	.ico {
		width: 56px;
		height: 56px;
		fill: none;
		stroke: var(--ink);
		stroke-width: 2.5;
		stroke-linejoin: round;
		margin-bottom: 18px;
	}
	.ico.ok {
		stroke: var(--accent);
	}
	h3 {
		font-size: 40px;
		font-stretch: 75%;
		font-weight: 700;
		line-height: 1;
		letter-spacing: -0.005em;
	}
	h3.done {
		color: var(--accent);
	}
	.sub {
		margin-top: 14px;
		font-size: 17px;
		line-height: 1.35;
		color: var(--ink-2);
		max-width: 22ch;
	}
	.fields {
		display: grid;
		gap: 8px;
		padding-top: 74px;
		max-width: 340px;
	}
	.fields .lbl {
		font-size: 12px;
		color: var(--ink-2);
		margin-top: 6px;
	}
	.input {
		height: 50px;
		border: 2px solid var(--ink-2);
		padding: 0 14px;
		display: flex;
		align-items: center;
		font-family: var(--mono);
		font-size: 19px;
		white-space: nowrap;
		overflow: hidden;
	}
	.input.focus {
		border-color: var(--accent);
	}
	.caret {
		display: inline-block;
		width: 2px;
		height: 24px;
		margin-left: 2px;
		background: var(--accent);
	}
	.row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		padding: 10px 0;
		border-bottom: 1.5px solid var(--rule);
	}
	.row span {
		font-size: 12px;
		color: var(--ink-2);
	}
	.row b {
		font-size: 19px;
		font-weight: 560;
	}
	.row b.hot {
		color: var(--accent);
	}
	.progress {
		height: 10px;
		border: 2px solid var(--ink);
		margin-top: 16px;
		overflow: hidden;
	}
	.progress i {
		display: block;
		height: 100%;
		background: var(--accent);
		transform-origin: 0 0;
	}
	.small {
		font-size: 12px;
		color: var(--ink-2);
		margin-top: 8px;
	}
	.foot {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	.dots {
		display: flex;
		gap: 8px;
	}
	.dots i {
		width: 10px;
		height: 10px;
		border: 2px solid var(--ink-2);
		border-radius: 50%;
	}
	.dots i.on {
		background: var(--ink);
		border-color: var(--ink);
	}
	.btns {
		display: flex;
		gap: 12px;
	}
	.btn {
		font-size: 16px;
		font-weight: 600;
		padding: 9px 20px;
		border: 2px solid var(--ink);
	}
	.btn.primary {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--paper);
	}
	/* phones: one column inside the screen's visible middle, type sized up for the smaller scale */
	.screen.narrow {
		padding-inline: var(--inset);
	}
	.narrow .bar {
		font-size: 15px;
	}
	.narrow .body {
		grid-template-columns: 1fr;
		gap: 18px;
		padding: 16px 0 0;
	}
	.narrow h3 {
		font-size: 44px;
	}
	.narrow .sub {
		font-size: 19px;
		max-width: none;
	}
	.narrow .fields {
		padding-top: 0;
		max-width: none;
	}
	.narrow .fields .lbl,
	.narrow .row span,
	.narrow .small {
		font-size: 15px;
	}
	.narrow .input,
	.narrow .row b {
		font-size: 22px;
	}
	.narrow .btn {
		font-size: 18px;
	}

	/* ── carts ── */
	.yardclip {
		position: absolute;
		inset: var(--band) 0 96px 0;
		overflow: hidden;
		pointer-events: none;
	}
	.yardin {
		position: absolute;
		left: 0;
		top: calc(-1 * var(--band));
	}
	.yard {
		position: absolute;
		left: 0;
		top: 0;
		width: 0;
		height: 0;
		transform-origin: 0 0;
	}
	.cart {
		position: absolute;
		left: 0;
		top: 0;
		margin: 0;
	}
	svg.cart {
		display: block;
		height: auto;
		overflow: visible;
	}
	.lab b {
		font-weight: 500;
		color: var(--ink);
	}
	.lab b.hot,
	.lab .rate {
		color: var(--accent);
	}
	.lab .rate {
		margin-left: 8px;
		padding: 1px 6px;
		border: 1px solid var(--accent);
	}
	.cart svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.frame,
	.floor {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.floor {
		fill: var(--paper-2);
	}
	.thin {
		stroke: var(--ink-2);
		stroke-width: 1;
	}
	.slab {
		fill: var(--paper-2);
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.led {
		fill: var(--paper);
		stroke: var(--ink-2);
		stroke-width: 1;
	}
	.led.on {
		fill: var(--accent);
		stroke: var(--accent);
	}
	.cart figcaption {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin-top: 8px;
		font-size: 10px;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}

	/* ── copy layer ── */
	.copy {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.head {
		position: absolute;
		top: 72px;
		left: var(--rail);
		right: var(--gutter);
	}
	.count {
		position: absolute;
		top: 76px;
		right: var(--gutter);
		text-align: right;
	}
	.lab {
		font-size: 10px;
		color: var(--ink-2);
	}
	.big {
		font-size: clamp(52px, 6.4vw, 96px);
		font-stretch: 62%;
		font-weight: 800;
		line-height: 0.9;
		font-variant-numeric: tabular-nums;
		margin-top: 4px;
	}
	/* the keystroke box is centred on the setup screen's footer row, and grows with the screen */
	.keys {
		position: absolute;
		left: 50%;
		bottom: var(--kb);
		transform: translate(-50%, 50%) scale(var(--ks));
		padding: 12px 14px;
		background: var(--paper);
		border: 1px solid var(--ink);
		max-width: calc(100vw - 32px);
	}
	.caps {
		display: flex;
		gap: 6px;
		margin-top: 8px;
		min-height: 34px;
	}
	kbd {
		font-family: var(--mono);
		font-size: 13px;
		min-width: 34px;
		height: 34px;
		padding: 0 9px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: 1px solid var(--ink);
		border-bottom-width: 3px;
		color: var(--ink);
		background: var(--paper-2);
		white-space: nowrap;
	}
	kbd.now {
		border-color: var(--accent);
		color: var(--accent);
		background: var(--paper);
	}
	kbd.idle {
		color: var(--ink-2);
	}
	.facts {
		position: absolute;
		left: var(--rail);
		right: var(--gutter);
		bottom: 26px;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		border-top: 1px solid var(--ink);
	}
	.facts div {
		padding: 10px 14px 0 0;
		min-width: 0;
	}
	.facts dt {
		font-size: 30px;
		font-stretch: 62%;
		font-weight: 800;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	.facts dd {
		margin: 4px 0 0;
		font-size: 9.5px;
		color: var(--ink-2);
		line-height: 1.35;
	}

	@media (max-width: 820px) {
		.yardclip {
			bottom: 150px;
		}
		.head {
			top: 56px;
		}
		.count {
			left: var(--rail);
			right: auto;
			text-align: left;
			display: flex;
			align-items: baseline;
			gap: 12px;
		}
		.big {
			font-size: 40px;
		}
		.facts {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			bottom: 18px;
		}
		.facts div {
			padding: 8px 8px 6px 0;
		}
		.facts dt {
			font-size: 22px;
		}
		.facts dd {
			font-size: 8.5px;
		}
		/* phones: it sits on the deck, under the screen */
		.keys {
			bottom: 72px;
			transform: translateX(-50%);
			padding: 10px 12px;
		}
		kbd {
			font-size: 11px;
			min-width: 28px;
			height: 28px;
			padding: 0 6px;
		}
	}
</style>
