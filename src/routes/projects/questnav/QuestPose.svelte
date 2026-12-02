<script lang="ts">
	/**
	 * "How the pose is built" (QUESTNAV_PAGE, How it works). Drawn inline (not as an <img>) so it takes
	 * the page's colour tokens and follows the scheme, including the ?scheme= override, like CodeSplit.
	 * The same drawing as static/projects/questnav/questnav-pose(-narrow).svg; the narrow one shows
	 * under 700px.
	 */
	let { alt }: { alt: string } = $props();
	const uid = $props.id();
</script>

{#snippet heads(id: string)}
	<defs>
		<marker id="{id}a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"
			><path class="ink" d="M0,0 L10,5 L0,10 z" /></marker
		>
		<marker id="{id}g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"
			><path class="mute" d="M0,0 L10,5 L0,10 z" /></marker
		>
	</defs>
{/snippet}

<svg class="qp wide" viewBox="0 0 1200 540" width="1200" height="540" role="img" aria-label={alt}>
	{@render heads(`${uid}w`)}
	<rect class="bg" width="1200" height="540" />
	<text class="title" x="40" y="58">How the pose is built</text>

	<rect class="box" x="40" y="114" width="340" height="104" />
	<text class="name" x="62" y="158">Headset tracking</text>
	<text class="sub" x="62" y="190">VIO, up to 120 times a second</text>

	<rect class="box" x="40" y="322" width="340" height="104" />
	<text class="name" x="62" y="366">AprilTag sightings</text>
	<text class="sub" x="62" y="398">where the tags say it is</text>

	<path class="wire" d="M380 374 H420" marker-end="url(#{uid}wa)" />
	<rect class="box" x="424" y="322" width="252" height="104" />
	<text class="name mid" x="550" y="366">Checks</text>
	<text class="sub mid" x="550" y="398">enough tags, close enough</text>
	<path class="wire drop" d="M550 426 V474" marker-end="url(#{uid}wg)" />
	<text class="tag mute mid" x="550" y="502">DROPPED</text>

	<path class="wire" d="M380 166 H690 V232 H736" marker-end="url(#{uid}wa)" />
	<text class="tag" x="404" y="152">HOW FAR IT MOVED</text>
	<path class="wire" d="M676 374 H690 V300 H736" marker-end="url(#{uid}wa)" />

	<rect class="kf" x="740" y="188" width="220" height="156" />
	<text class="name big mid" x="850" y="258">Kalman filter</text>
	<text class="sub cu mid" x="850" y="290">blends the two</text>

	<path class="wire" d="M960 266 H1006" marker-end="url(#{uid}wa)" />
	<rect class="robot" x="1010" y="214" width="160" height="104" />
	<text class="name on mid" x="1090" y="258">Robot</text>
	<text class="sub on2 mid sm" x="1090" y="290">NetworkTables</text>
</svg>

<svg class="qp narrow" viewBox="0 0 600 780" width="600" height="780" role="img" aria-label={alt}>
	{@render heads(`${uid}n`)}
	<rect class="bg" width="600" height="780" />
	<text class="title" x="30" y="52">How the pose is built</text>

	<rect class="box" x="30" y="86" width="264" height="110" />
	<text class="name n" x="48" y="128">Headset tracking</text>
	<text class="sub" x="48" y="156">VIO, up to 120 times</text>
	<text class="sub" x="48" y="178">a second</text>

	<rect class="box" x="306" y="86" width="264" height="110" />
	<text class="name n" x="324" y="128">AprilTag sightings</text>
	<text class="sub" x="324" y="156">where the tags say it is</text>

	<path class="wire" d="M438 196 V252" marker-end="url(#{uid}na)" />
	<rect class="box" x="306" y="256" width="264" height="100" />
	<text class="name n mid" x="438" y="298">Checks</text>
	<text class="sub mid" x="438" y="328">enough tags, close enough</text>
	<path class="wire drop" d="M520 356 V404" marker-end="url(#{uid}ng)" />
	<text class="tag mute mid" x="520" y="430">DROPPED</text>

	<path class="wire" d="M162 196 V486" marker-end="url(#{uid}na)" />
	<text class="tag" x="176" y="300">HOW FAR</text>
	<text class="tag" x="176" y="320">IT MOVED</text>
	<path class="wire" d="M380 356 V486" marker-end="url(#{uid}na)" />

	<rect class="kf" x="30" y="490" width="430" height="110" />
	<text class="name big mid" x="245" y="540">Kalman filter</text>
	<text class="sub cu mid" x="245" y="572">blends the two</text>

	<path class="wire" d="M245 600 V646" marker-end="url(#{uid}na)" />
	<rect class="robot" x="30" y="650" width="430" height="100" />
	<text class="name on mid" x="245" y="696">Robot</text>
	<text class="sub on2 mid" x="245" y="726">NetworkTables</text>
</svg>

<style>
	.qp {
		display: block;
		width: 100%;
		height: auto;
		font-family: var(--display);
	}
	.narrow {
		display: none;
	}
	@media (max-width: 699px) {
		.wide {
			display: none;
		}
		.narrow {
			display: block;
		}
	}
	.bg {
		fill: var(--paper);
	}
	.ink {
		fill: var(--ink);
	}
	.title {
		font-size: 26px;
		font-weight: 700;
		letter-spacing: -0.5px;
		fill: var(--ink);
	}
	.box {
		fill: var(--paper);
		stroke: var(--ink);
		stroke-width: 3;
	}
	.kf {
		fill: color-mix(in srgb, var(--shock) 14%, var(--paper));
		stroke: var(--shock);
		stroke-width: 4;
	}
	.robot {
		fill: var(--ink);
	}
	.wire {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	/* the dropped sightings: dashed and in the quieter ink, which still reads at 4.5:1 */
	.wire.drop {
		stroke: var(--ink-2);
		stroke-dasharray: 7 6;
	}
	.name {
		font-size: 26px;
		font-weight: 750;
		letter-spacing: -0.5px;
		fill: var(--ink);
	}
	.name.n {
		font-size: 24px;
	}
	.name.big {
		font-size: 28px;
		letter-spacing: -0.6px;
	}
	.sub {
		font-size: 17px;
		fill: var(--ink-2);
	}
	.sub.sm {
		font-size: 16px;
	}
	/* the wide drawing shrinks to about 0.6 beside the page's sidebar, so its small text starts at 20 */
	.wide .sub,
	.wide .sub.sm,
	.wide .tag {
		font-size: 20px;
	}
	.tag {
		font-size: 15px;
		font-weight: 650;
		letter-spacing: 1.4px;
		fill: var(--ink-2);
	}
	.mute {
		fill: var(--ink-2);
	}
	.mid {
		text-anchor: middle;
	}
	.cu {
		fill: var(--shock-text);
	}
	.on {
		fill: var(--paper);
	}
	.on2 {
		fill: color-mix(in srgb, var(--paper) 78%, var(--ink));
	}
</style>
