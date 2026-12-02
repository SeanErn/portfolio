<script lang="ts">
	import ChapterHead from '../kit/ChapterHead.svelte';
	import Pinout from '../kit/Pinout.svelte';
	import { chapters } from '../content';

	const ref = chapters.find((c) => c.id === 'skills')!.ref;
</script>

<div class="chapter" id="skills" data-chapter="skills">
	<div class="wrap">
		<ChapterHead {ref} org="Skills" role="Technical · Professional" compact />
		<div class="chip">
			<Pinout lit={1} />
		</div>
	</div>
</div>

<style>
	.wrap {
		/* keeps the chip near the heading on wide screens */
		max-width: 1500px;
		display: grid;
		grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.6fr);
		align-items: start;
		gap: 40px;
		padding: 40px var(--gutter) 120px var(--rail);
	}
	.chip {
		display: flex;
		justify-content: center;
	}
	@media (max-width: 980px) {
		.wrap {
			grid-template-columns: 1fr;
			gap: 24px;
			padding-top: 24px;
			padding-bottom: 88px;
		}
	}
</style>
