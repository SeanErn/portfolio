<script lang="ts">
	/**
	 * U6 — Georgia Tech. A static spec block: degree, GPA, coursework, teams.
	 */
	import ChapterHead from '../kit/ChapterHead.svelte';
	import { chapters, gatech as data } from '../content';

	const ref = chapters.find((c) => c.id === 'gatech')!.ref;
</script>

<div class="chapter" id="gatech" data-chapter="gatech">
	<ChapterHead {ref} org={data.short} role={data.degree} when={data.when} where="Atlanta, GA" />

	<div class="spec">
		<div>
			<p class="mono lab">GPA</p>
			<div class="strip">
				<svg viewBox="0 0 200 36" preserveAspectRatio="none" aria-hidden="true">
					<line class="grid" x1="0" y1="21" x2="200" y2="21" />
					<line class="grid" x1="0" y1="35.5" x2="200" y2="35.5" />
					<line class="sig" x1="0" y1="6" x2="200" y2="6" />
				</svg>
				<span class="mono val">{data.gpa}<small> / 4.0</small></span>
			</div>
		</div>

		<div class="list">
			<p class="mono lab">Coursework</p>
			<ul>
				{#each data.coursework as c}
					<li><span class="box" aria-hidden="true"></span>{c}</li>
				{/each}
			</ul>
		</div>

		<div class="list">
			<p class="mono lab">Teams</p>
			<ul class="teams">
				{#each data.teams as t}
					<li>{t}</li>
				{/each}
			</ul>
		</div>
	</div>
</div>

<style>
	.chapter {
		padding: 120px var(--gutter) 140px var(--rail);
	}
	.spec {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(24px, 4vw, 56px);
		max-width: 1180px;
		margin-top: 48px;
	}

	.lab {
		color: var(--ink-2);
		font-size: 10.5px;
		padding-bottom: 6px;
		border-bottom: 1px solid var(--ink);
		margin-bottom: 8px;
	}
	.strip {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: 16px;
	}
	.strip svg {
		width: 100%;
		height: 36px;
		display: block;
	}
	.strip line {
		vector-effect: non-scaling-stroke;
	}
	.grid {
		stroke: var(--rule);
		stroke-width: 1;
	}
	.sig {
		stroke: var(--accent);
		stroke-width: 2.5;
	}
	.val {
		font-family: var(--sans);
		font-stretch: 62%;
		font-weight: 780;
		font-size: 2.6rem;
		line-height: 1;
		letter-spacing: 0;
		text-transform: none;
	}
	.val small {
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 400;
		color: var(--ink-2);
		vertical-align: top;
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 4px;
	}
	.list li {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 16px;
		font-stretch: 85%;
		font-weight: 540;
	}
	.box {
		position: relative;
		flex: none;
		width: 12px;
		height: 12px;
		border: 1px solid var(--ink);
	}
	.box::after {
		content: '';
		position: absolute;
		inset: 2px;
		background: var(--ink);
	}
	.teams li {
		color: var(--ink-2);
	}
	.teams li::before {
		content: '';
		flex: none;
		width: 12px;
		height: 1px;
		background: var(--ink);
	}

	@media (max-width: 980px) {
		.chapter {
			padding-top: 88px;
			padding-bottom: 96px;
		}
		.spec {
			grid-template-columns: minmax(0, 1fr);
			gap: 24px;
			max-width: 560px;
			margin-top: 32px;
		}
		.val {
			font-size: 2rem;
		}
		.list li {
			font-size: 15px;
		}
	}
</style>
