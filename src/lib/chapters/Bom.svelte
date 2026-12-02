<script lang="ts">
	/**
	 * Leadership and activities as a plain table. Notes that point at another chapter link to it.
	 */
	import ChapterHead from '../kit/ChapterHead.svelte';
	import { chapters, leadership, activities, questnav, type ChapterId } from '../content';

	const ref = chapters.find((c) => c.id === 'bom')!.ref;
	const chapter = (id: ChapterId) => chapters.find((c) => c.id === id)!;

	type Row = { years: string; desc: string; note: string; link?: ChapterId };

	// cross-references to the other chapters on the page
	const leadNotes: Record<string, { note?: string; link: ChapterId }> = {
		'FIRST Robotics Programming Team Captain': { link: 'frc' },
		'Chick-fil-A Shift Leader': { link: 'cfa' },
		'QuestNav Lead Maintainer': { note: questnav.when, link: 'questnav' }
	};
	const lead: Row[] = leadership.map((l) => {
		const n = l.qty.split(' ')[0];
		const x = leadNotes[l.item];
		return { years: /\d/.test(n) ? n : '', desc: l.item, note: x?.note ?? '', link: x?.link };
	});

	const actLinks: Record<string, ChapterId> = {
		'FIRST Robotics': 'frc',
		'Chi Phi Fraternity': 'gatech'
	};
	const acts: Row[] = activities.map((a) => {
		// "Boy Scouts: Eagle Scout, 2025" → description + note; "…Landers, avionics" likewise
		let desc = a;
		let note = '';
		const colon = a.indexOf(': ');
		const paren = a.match(/^(.*) \((.*)\)$/);
		if (paren) [desc, note] = [paren[1], paren[2]];
		else if (colon > 0) [desc, note] = [a.slice(0, colon), a.slice(colon + 2)];
		else if (a.includes(', ')) {
			const k = a.lastIndexOf(', ');
			[desc, note] = [a.slice(0, k), a.slice(k + 2)];
		}
		const link = /Georgia Tech|GT /.test(desc) ? 'gatech' : actLinks[a];
		return { years: '', desc, note, link };
	});

	const sections = [
		{ title: 'Leadership', rows: lead },
		{ title: 'Activities', rows: acts }
	];
</script>

{#snippet noteOf(r: Row)}
	{r.note}{#if r.note && r.link}{' · '}{/if}{#if r.link}<a href="#{r.link}">{chapter(r.link).label} ↑</a>{/if}
{/snippet}

<div class="chapter" id="bom" data-chapter="bom">
	<ChapterHead {ref} org="Leadership" role="And activities" />

	<table class="bom">
		<colgroup>
			<col class="c-years" />
			<col class="c-desc" />
			<col class="c-note" />
		</colgroup>
		<thead>
			<tr class="mono">
				<th>Years</th>
				<th>Description</th>
				<th class="hn">Notes</th>
			</tr>
		</thead>
		{#each sections as s}
			<tbody>
				<tr class="sec">
					<th colspan="3" class="mono">{s.title}</th>
				</tr>
				{#each s.rows as r}
					<tr>
						<td class="years"><b>{r.years}</b></td>
						<td class="desc">
							<span class="part">{r.desc}</span>
							{#if r.note || r.link}<span class="sub">{@render noteOf(r)}</span>{/if}
						</td>
						<td class="note">
							{#if r.note || r.link}{@render noteOf(r)}{:else}—{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		{/each}
	</table>
</div>

<style>
	.chapter {
		padding: 120px var(--gutter) 140px var(--rail);
	}
	.bom {
		width: 100%;
		max-width: 1180px;
		margin-top: 48px;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	.c-years {
		width: 92px;
	}
	.c-note {
		width: 32%;
	}
	thead th {
		text-align: left;
		font-weight: 500;
		font-size: 10.5px;
		color: var(--ink-2);
		padding: 0 12px 8px 0;
		border-bottom: 1.5px solid var(--ink);
	}
	.sec th {
		text-align: left;
		font-weight: 500;
		font-size: 10.5px;
		color: var(--ink);
		padding: 22px 0 8px;
		border-bottom: 1px solid var(--ink);
	}
	tbody tr:not(.sec) {
		border-bottom: 1px solid var(--rule);
	}
	td {
		padding: 11px 12px 11px 0;
		vertical-align: baseline;
		color: var(--ink);
	}
	td > * {
		display: inline-block;
	}
	.years b {
		font-stretch: 62%;
		font-weight: 760;
		font-size: 1.6rem;
		line-height: 1;
	}
	.part {
		font-size: clamp(1.05rem, 1.5vw, 1.3rem);
		font-stretch: 85%;
		font-weight: 600;
		line-height: 1.2;
	}
	.sub {
		display: none;
	}
	td.note {
		font-size: 15px;
		font-stretch: 90%;
		color: var(--ink-2);
	}
	.note a,
	.sub a {
		color: var(--ink);
		text-decoration-color: var(--rule);
		text-underline-offset: 3px;
	}
	.note a:hover,
	.note a:focus-visible,
	.sub a:hover,
	.sub a:focus-visible {
		color: var(--accent);
		text-decoration-color: currentColor;
	}

	@media (max-width: 720px) {
		.chapter {
			padding-top: 96px;
			padding-bottom: 96px;
		}
		.bom {
			margin-top: 32px;
		}
		.c-years {
			width: 52px;
		}
		.c-note,
		.hn,
		td.note {
			display: none;
		}
		td {
			padding: 9px 8px 9px 0;
		}
		.years b {
			font-size: 1.3rem;
		}
		.part {
			font-size: 1rem;
		}
		.sub {
			display: block;
			margin-top: 2px;
			font-size: 13px;
			color: var(--ink-2);
		}
		thead th {
			font-size: 9.5px;
			padding-right: 6px;
		}
	}
</style>
