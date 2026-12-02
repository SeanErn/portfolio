<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { resumePdf } from '../content';
</script>

<footer class="foot">
	<div class="wrap in">
		<p class="name"><span class="sq" aria-hidden="true"></span>Sean Ernstes</p>
		<nav aria-label="Footer">
			<a href={resolve('/')}>Home</a>
			<a href={`${resolve('/')}#projects`}>Projects</a>
			<a href={resolve('/projects/calccharger')}>CalcCharger</a>
			<a href={asset(resumePdf)} download="Sean_Ernstes_Resume.pdf">Download resume (PDF)</a>
			<a href={resolve('/simple')}>Simple version</a>
		</nav>
		<p class="built">Built with SvelteKit.</p>
	</div>
</footer>

<style>
	.foot {
		margin-top: clamp(64px, 12vh, 140px);
		background: var(--ink);
		color: var(--paper);
	}
	.in {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 14px 32px;
		padding-top: 28px;
		padding-bottom: 32px;
		font-size: 15px;
	}
	.name {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		font-family: var(--display);
		font-weight: 780;
		font-size: 18px;
	}
	.sq {
		width: 12px;
		height: 12px;
		background: var(--shock);
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 20px;
	}
	/* a taller tap area with no change to the layout */
	nav a {
		display: inline-block;
		padding-block: 10px;
		margin-block: -10px;
	}
	.built {
		margin-left: auto;
		opacity: 0.75;
	}
</style>
