<script lang="ts">
	/**
	 * The board, taken apart by scrolling. The 3D board sits still in a three-quarter view, then splits
	 * into its layers while each part's callout flies out on a leader line. The rest of the scene holds the
	 * exploded view, so it can be turned by dragging and walked through part by part (click or tap a part,
	 * or focus the board and use the left and right arrow keys). Reduced motion shows the exploded still.
	 */
	import Scene from '../k/Scene.svelte';
	import Board3D from './Board3D.svelte';
	import type { Callout } from './data';
	import { ease, seg } from '../kit/motion';

	/** From the BOM and the two design reviews, in the order power flows through the board. */
	const parts: Callout[] = [
		{ ref: 'J1', name: 'USB-C in', note: 'The USB-C cable plugs in here' },
		{ ref: 'R1', name: '5.1k CC resistor', note: 'Tells a USB-C charger to turn on 5 V' },
		{ ref: 'R2', name: '5.1k CC resistor', note: 'Tells a USB-C charger to turn on 5 V' },
		{ ref: 'U1', name: 'Static protection', note: 'A USBLC6-2 chip that protects the lines from static' },
		{ ref: 'C2', name: '100 nF capacitor', note: 'Next to U1, added after the schematic review' },
		{ ref: 'C1', name: '4.7 µF capacitor', note: 'On the 5 V line' },
		{ ref: 'J2', name: 'Mini-B plug', note: 'Plugs into the calculator' }
	];

	let selected = $state<string | null>(null);
</script>

<Scene label="The CalcCharger board, taken apart" length={90} still={1} pinShort>
	{#snippet children(p)}
		<div class="bs">
			<p class="label kick">Every part on the board</p>
			<div class="box">
				<Board3D
					explode={ease(seg(p, 0.05, 0.5))}
					autoRotate={false}
					yaw={-24}
					labels={false}
					callouts={parts}
					bind:selected
					hint="Drag to turn it. Click or tap a part, or use the arrow keys."
					label="CalcCharger parts, a 3D model you can turn by dragging"
				/>
			</div>
		</div>
	{/snippet}
</Scene>

<style>
	.bs {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		padding: calc(var(--bar) + 3svh) 0 3svh;
	}
	.kick {
		color: var(--shock-text);
	}
	.box {
		flex: 1;
		min-height: 0;
		margin-top: 8px;
	}
</style>
