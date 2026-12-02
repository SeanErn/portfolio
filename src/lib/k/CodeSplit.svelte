<script lang="ts">
	/**
	 * "How the code is split" (FRC5152_PAGE, The code): a subsystem talks to one hardware interface,
	 * with a real and a simulated version behind it. Drawn inline (not as an <img>) so it takes the
	 * page's colour tokens and follows the scheme, including the ?scheme= override. The same
	 * drawing as static/projects/frc-5152/frc-5152-code-split(-narrow).svg.
	 * `responsive` swaps to the narrow drawing under 700px; without it only the wide one is drawn.
	 */
	let { alt, responsive = false }: { alt: string; responsive?: boolean } = $props();
	const uid = $props.id();
</script>

{#snippet arrowhead(id: string)}
	<defs>
		<marker {id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"
			><path class="ink" d="M0,0 L10,5 L0,10 z" /></marker
		>
	</defs>
{/snippet}

<svg class="cs wide" class:responsive viewBox="0 0 1100 641" width="1100" height="641" role="img" aria-label={alt}>
	{@render arrowhead(`${uid}w`)}
	<rect class="bg" width="1100" height="641" />
	<text class="title" x="48" y="62">How the code is split</text>

	<rect class="box" x="370" y="104" width="360" height="96" />
	<text class="name" x="550" y="148">Subsystem</text>
	<text class="sub" x="550" y="178">what the robot does</text>
	<line class="wire" x1="550" y1="200" x2="550" y2="252" marker-end="url(#{uid}w)" />

	<rect class="iface" x="320" y="256" width="460" height="96" />
	<text class="name" x="550" y="300">Hardware interface</text>
	<text class="sub cu" x="550" y="330">the same calls either way</text>
	<path class="wire" d="M470 352 V392 H300 V432" marker-end="url(#{uid}w)" />
	<path class="wire" d="M630 352 V392 H800 V432" marker-end="url(#{uid}w)" />

	<rect class="box" x="110" y="436" width="380" height="96" />
	<text class="name" x="300" y="480">Real version</text>
	<text class="sub" x="300" y="510">motors and sensors</text>
	<rect class="box dash" x="610" y="436" width="380" height="96" />
	<text class="name" x="800" y="480">Simulated version</text>
	<text class="sub" x="800" y="510">no robot needed</text>

	<text class="where" x="300" y="578">ON THE ROBOT</text>
	<text class="where" x="800" y="578">ON A LAPTOP</text>
</svg>

{#if responsive}
	<svg class="cs narrow" viewBox="0 0 600 620" width="600" height="620" role="img" aria-label={alt}>
		{@render arrowhead(`${uid}n`)}
		<rect class="bg" width="600" height="620" />
		<text class="title" x="30" y="52">How the code is split</text>

		<rect class="box" x="120" y="88" width="360" height="96" />
		<text class="name" x="300" y="132">Subsystem</text>
		<text class="sub" x="300" y="162">what the robot does</text>
		<line class="wire" x1="300" y1="184" x2="300" y2="236" marker-end="url(#{uid}n)" />

		<rect class="iface" x="60" y="240" width="480" height="96" />
		<text class="name" x="300" y="284">Hardware interface</text>
		<text class="sub cu" x="300" y="314">the same calls either way</text>
		<path class="wire" d="M230 336 V376 H160 V416" marker-end="url(#{uid}n)" />
		<path class="wire" d="M370 336 V376 H440 V416" marker-end="url(#{uid}n)" />

		<rect class="box" x="30" y="420" width="260" height="104" />
		<text class="name sm" x="160" y="464">Real version</text>
		<text class="sub sm" x="160" y="494">motors and sensors</text>
		<rect class="box dash" x="310" y="420" width="260" height="104" />
		<text class="name sm" x="440" y="464">Simulated version</text>
		<text class="sub sm" x="440" y="494">no robot needed</text>

		<text class="where" x="160" y="566">ON THE ROBOT</text>
		<text class="where" x="440" y="566">ON A LAPTOP</text>
	</svg>
{/if}

<style>
	.cs {
		display: block;
		width: 100%;
		height: auto;
		font-family: var(--display);
	}
	.narrow {
		display: none;
	}
	@media (max-width: 699px) {
		.wide.responsive {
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
	.dash {
		stroke-dasharray: 10 7;
	}
	.iface {
		fill: color-mix(in srgb, var(--shock) 14%, var(--paper));
		stroke: var(--shock);
		stroke-width: 4;
	}
	.wire {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.name {
		font-size: 28px;
		font-weight: 750;
		letter-spacing: -0.6px;
		fill: var(--ink);
		text-anchor: middle;
	}
	.sub {
		font-size: 18px;
		fill: var(--ink-2);
		text-anchor: middle;
	}
	.name.sm {
		font-size: 26px;
		letter-spacing: -0.5px;
	}
	.sub.sm {
		font-size: 17px;
	}
	.cu {
		fill: var(--shock-text);
	}
	.where {
		font-size: 15px;
		font-weight: 650;
		letter-spacing: 1.4px;
		fill: var(--ink-2);
		text-anchor: middle;
	}
</style>
