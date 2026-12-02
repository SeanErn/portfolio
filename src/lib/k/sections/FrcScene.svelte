<script lang="ts">
	/**
	 * FRC 5152's display phrase, "Move one way while facing another", as a swerve robot seen from
	 * above. It drives straight along the arrow while its frame turns, and each wheel turns back by the
	 * same angle, so the wheels keep pointing the way it drives. That's what swerve modules do.
	 * Both lines rise out of a baseline mask, one after the other.
	 */
	import Scene from '../Scene.svelte';
	import { ease, easeOut, seg, wght } from '../../kit/motion';

	const wheels = ['fl', 'fr', 'bl', 'br'];
</script>

<Scene label="Swerve drive lets the robot move one way while facing another" length={80} still={1}>
	{#snippet children(p)}
		{@const go = ease(seg(p, 0.2, 0.7))}
		{@const turn = ease(seg(p, 0.26, 0.7))}
		{@const lead = easeOut(seg(p, 0.04, 0.18))}
		{@const sub = easeOut(seg(p, 0.3, 0.44))}
		{@const a = -135 * turn}
		<div class="frc" style:--go={go}>
			<p class="label src">FRC 5152</p>
			<p class="line one" aria-hidden="true">
				<span class="m"><span style:transform="translateY({(1 - lead) * 115}%)">Move one way</span></span>
			</p>
			<p class="line two" aria-hidden="true">
				<span class="m"
					><span style:transform="translateY({(1 - sub) * 115}%)"
						>while facing <b class="other" style:font-weight={wght(turn, 220, 880)}>another</b></span
					></span
				>
			</p>

			<div class="field" aria-hidden="true">
				<span class="track"></span>
				<div class="bot">
					<div class="frame" style:transform="rotate({a}deg)">
						{#each wheels as w (w)}
							<span class="wheel {w}" style:transform="rotate({-a}deg)"></span>
						{/each}
					</div>
				</div>
			</div>
		</div>
	{/snippet}
</Scene>

<style>
	.frc {
		/* F: the big lines; R: the robot's frame; x0/x1: where it starts and stops */
		--F: min(8.2vw, 14cqh);
		--R: min(17cqh, 15vw);
		--y-one: 17cqh;
		--y-field: 70cqh;
		--x0: calc(var(--gutter) + var(--R) * 0.25);
		--x1: calc(100vw - var(--gutter) - var(--R) * 1.9);
		position: absolute;
		inset: 0;
		font-family: var(--display);
	}
	@media (max-width: 700px), (orientation: portrait) and (max-width: 1100px) {
		.frc {
			--F: min(15vw, 9cqh);
			--R: min(26vw, 17cqh);
			--y-one: 20cqh;
			--y-field: 72cqh;
		}
		.two .m > span {
			white-space: normal;
		}
		.other {
			display: block;
		}
	}
	.src {
		position: absolute;
		left: var(--gutter);
		top: calc(var(--bar) + 4cqh);
		color: var(--shock-text);
	}
	.line {
		position: absolute;
		left: var(--gutter);
		right: var(--gutter);
		font-size: var(--F);
		letter-spacing: -0.045em;
		line-height: 0.92;
		white-space: nowrap;
		margin-left: -0.04em;
	}
	.one {
		top: var(--y-one);
		font-weight: 860;
	}
	.two {
		top: calc(var(--y-one) + var(--F) * 1.02);
		font-weight: 300;
	}
	.m {
		display: inline-block;
		overflow: hidden;
		padding-bottom: 0.14em;
		margin-bottom: -0.14em;
		vertical-align: top;
	}
	.m > span {
		display: inline-block;
	}
	.other {
		color: var(--shock-text);
	}

	.field {
		position: absolute;
		left: 0;
		right: 0;
		top: var(--y-field);
	}
	/* the way it drives: a rule with an arrowhead, from the start to past where it stops */
	.track {
		position: absolute;
		left: var(--gutter);
		right: var(--gutter);
		top: -1px;
		height: 2px;
		background: var(--ink);
		opacity: 0.35;
	}
	.track::after {
		content: '';
		position: absolute;
		right: -2px;
		top: -7px;
		border: 8px solid transparent;
		border-right: 0;
		border-left: 14px solid var(--ink);
	}
	.bot {
		position: absolute;
		left: 0;
		top: calc(var(--R) * -0.5);
		width: var(--R);
		height: var(--R);
		transform: translate3d(calc(var(--x0) + (var(--x1) - var(--x0)) * var(--go)), 0, 0);
	}
	.frame {
		position: absolute;
		inset: 0;
		border: max(3px, calc(var(--R) * 0.035)) solid var(--ink);
		/* the front of the robot */
		border-top: calc(var(--R) * 0.1) solid var(--shock);
		background: var(--paper);
	}
	/* one wheel per corner module, short enough that no two touch at any angle */
	.wheel {
		position: absolute;
		width: 24%;
		height: 11%;
		margin: -5.5% 0 0 -12%;
		border-radius: 2px;
		background: var(--ink);
	}
	.fl,
	.bl {
		left: 25%;
	}
	.fr,
	.br {
		left: 75%;
	}
	.fl,
	.fr {
		top: 30%;
	}
	.bl,
	.br {
		top: 75%;
	}
</style>
