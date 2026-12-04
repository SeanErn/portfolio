<script lang="ts">
	/**
	 * The home page (Sean picked the lean option on 2026-12-02; the older full page with the chapter
	 * sections is kept in shared/backup/home-full-page.svelte). No chapter sections or their scroll scenes.
	 * Experience and Education are one row each (role, org, place, dates and the first line of the
	 * role's copy), Skills and Leadership share a spread on wide screens, and the projects are three
	 * cards. The hero, the "cheap enough" bridge out of About and the career staircase stay.
	 * The rows carry the chapter ids (#speechify, #georgia-tech...) that the Nav menu lists.
	 */
	import Meta from '../lib/k/Meta.svelte';
	import Arrow from '../lib/k/Arrow.svelte';
	import { asset, resolve } from '$app/paths';
	import Nav from '../lib/k/Nav.svelte';
	import Head from '../lib/k/Head.svelte';
	import Tx from '../lib/k/Tx.svelte';
	import CodeSplit from '../lib/k/CodeSplit.svelte';
	import HeroScene from '../lib/k/HeroScene.svelte';
	// the career staircase: version F, the original with a wireframe depth (Sean approved it 2026-12-02)
	import StepsF from '../lib/k/steps/StepsF.svelte';
	import Resume from '../lib/k/Resume.svelte';
	import Footer from '../lib/k/Footer.svelte';
	import { copy } from '../lib/k/copy.gen';
	import {
		about,
		contact,
		education,
		experience,
		goals,
		leadership,
		skills,
		welcome
	} from '../lib/k/site';
	import { jobs, school } from '../lib/k/sections/chapters';
	import { projects, projectsIntro } from '../lib/projects';
	import { questnav } from '../lib/content';

	/** Each role with the id of its chapter on the full page, so the Nav menu's links land on it. */
	const roles = experience.map((e, i) => ({ ...e, id: jobs[i]?.id ?? `job-${i}`, line: e.body[0] }));
	const gt = copy.GEORGIATECH.filter((l) => l.t === 'p').map((l) => l.s);
	const featured = projects.find((p) => p.featured)!;
	const others = projects.filter((p) => !p.featured);

	/** The address split at the @, so a <wbr> there is the only place a phone can wrap it. */
	const atSign = contact.email.indexOf('@');
	const mailUser = contact.email.slice(0, atSign);
	const mailHost = contact.email.slice(atSign);

	/**
	 * The Copy button. The clipboard API needs a secure page (https or localhost), so where it's
	 * missing or refused, the address is selected and the older copy command is tried. If that fails
	 * too, the address stays selected for a manual copy and the button says so.
	 */
	let mailEl = $state<HTMLAnchorElement>();
	let copied = $state<'' | 'Copied' | 'Selected'>('');
	let copiedTimer: ReturnType<typeof setTimeout> | undefined;
	async function copyEmail() {
		let ok = false;
		try {
			await navigator.clipboard.writeText(contact.email);
			ok = true;
		} catch {
			if (mailEl) {
				getSelection()?.selectAllChildren(mailEl);
				try {
					ok = document.execCommand('copy');
				} catch {}
			}
		}
		copied = ok ? 'Copied' : 'Selected';
		clearTimeout(copiedTimer);
		copiedTimer = setTimeout(() => (copied = ''), 2000);
	}
</script>

<Meta title="Sean Ernstes" description="Sean Ernstes is a computer engineering student at Georgia Tech, a software engineer at Speechify and the lead maintainer of QuestNav." person />

<Nav here="home" />

<main id="main">
	<HeroScene />

	<section id="welcome" class="sec wrap" aria-labelledby="h-welcome">
		<h2 class="seclabel label" id="h-welcome"><span>01</span>Welcome</h2>
		<div class="grid">
			<p class="lead"><Tx s={welcome[0]} /></p>
			<div class="body cols">
				{#each welcome.slice(1) as s (s)}<p><Tx {s} /></p>{/each}
			</div>
			<p class="actions">
				<a class="btn fill" href={resolve('/projects/calccharger')}
					>CalcCharger, my Discovery Project <Arrow /></a
				>
				<a class="btn" href="#resume">Resume</a>
				<a class="btn" href="#contact">Contact</a>
			</p>
		</div>
	</section>

	<section id="about" class="sec wrap" aria-labelledby="h-about">
		<Head n="02" title="About" id="h-about" />
		<div class="grid">
			<div class="body cols about">
				{#each about as s (s)}<p><Tx {s} /></p>{/each}
			</div>
		</div>
	</section>

	<section id="experience" class="sec wrap" aria-labelledby="h-experience">
		<Head n="03" title="Experience" id="h-experience" />
		<ol class="table">
			{#each roles as r (r.id)}
				<li id={r.id} class="entry">
					<p class="when label"><Tx s={r.when} /></p>
					<div class="who">
						<h3>{r.org}</h3>
						<p class="role">{r.role}</p>
						<p class="place label">{r.place}</p>
					</div>
					<p class="line"><Tx s={r.line} /></p>
				</li>
			{/each}
		</ol>
	</section>

	<section id="education" class="sub wrap" aria-labelledby="h-education">
		<Head n="04" title="Education" id="h-education" size="l" />
		<div class="table">
			<div id={school.id} class="entry">
				<p class="when label">{education.when}</p>
				<div class="who">
					<h3>{education.school}</h3>
					<p class="role">{education.degree}</p>
					<p class="place label">{education.gpa}</p>
				</div>
				<div class="line">
					<p><Tx s={gt[0]} /></p>
					<p><Tx s={education.body[0]} /></p>
				</div>
			</div>
		</div>
	</section>

	<div class="spread wrap">
		<section id="skills" class="sub" aria-labelledby="h-skills">
			<Head n="05" title="Skills" id="h-skills" size="l" />
			{#each skills as g (g.label)}
				<div class="group">
					<h3 class="label">{g.label}</h3>
					<ul class="flow">
						<!-- "Skill (where I used it)": the where-part is set smaller and quieter than the skill -->
						{#each g.items as s (s)}
							{@const [skill, where] = s.split(/ \((.*)\)$/)}
							<li class:one={!s.includes(' ')}><Tx s={skill} />{#if where}{' '}<span class="where">({where})</span>{/if}</li>
						{/each}
					</ul>
				</div>
			{/each}
		</section>

		<section id="leadership" class="sub" aria-labelledby="h-lead">
			<Head n="06" title="Leadership" id="h-lead" size="l" />
			<p class="intro">{leadership.intro}</p>
			<div class="group">
				<h3 class="label">Roles</h3>
				<ul class="roles">
					{#each leadership.roles as r (r.role)}
						<li><span>{r.role}</span>{#if r.span}<span class="span">{r.span}</span>{/if}</li>
					{/each}
				</ul>
			</div>
			<div class="group">
				<h3 class="label">{leadership.activitiesLabel}</h3>
				<ul class="flow small">
					{#each leadership.activities as s (s)}<li>{s}</li>{/each}
				</ul>
			</div>
		</section>
	</div>

	<section id="goals" class="sec wrap" aria-labelledby="h-goals">
		<Head n="07" title="Career goals" id="h-goals" />
		<div class="grid">
			<p class="lead"><Tx s={goals.longTerm} /></p>
		</div>
	</section>
	<StepsF />
	<section class="wrap goals-steps" aria-label="The steps">
		<ol class="steps">
			{#each goals.steps as s (s.label)}
				<li><p><Tx s={s.text} /></p></li>
			{/each}
		</ol>
	</section>

	<section id="resume" class="sec wrap" aria-labelledby="h-resume">
		<Resume n="08" />
	</section>

	<section id="projects" class="sec wrap" aria-labelledby="h-projects">
		<Head n="09" title="Projects" id="h-projects" />
		<div class="grid">
			<p class="lead small-lead">{projectsIntro}</p>
		</div>
		<a class="feature" href={resolve('/projects/calccharger')}>
			<div class="cover cut" style:--z={featured.cover?.zoom ?? 1}>
				<img
					src={asset(featured.cover!.src)}
					alt={featured.cover!.alt}
					width={featured.cover!.width}
					height={featured.cover!.height}
					loading="lazy"
				/>
			</div>
			<div class="ftext">
				<p class="label disc">Discovery Project</p>
				<h3>{featured.title}</h3>
				<p>{featured.summary}</p>
				<p class="meta label"><Tx s={featured.dates} /></p>
				<span class="go">Read about it <Arrow /></span>
			</div>
		</a>
		<ul class="cards">
			{#each others as pr (pr.slug)}
				<li>
					<a class="card" href={resolve(pr.page!)}>
						{#if pr.cover}
							<div class="cover" style:--z={pr.cover.zoom ?? 1}>
								{#if pr.slug === 'frc-5152'}
									<CodeSplit alt={pr.cover.alt} />
								{:else}
									<img
										src={asset(pr.cover.src)}
										alt={pr.cover.alt}
										width={pr.cover.width}
										height={pr.cover.height}
										loading="lazy"
									/>
								{/if}
							</div>
						{/if}
						<h3>{pr.title}</h3>
						<p>{pr.summary}</p>
						<p class="meta label">
							<Tx s={pr.dates} />{#if pr.slug === 'questnav'}<br />{questnav.stats.stars} stars on GitHub{/if}
						</p>
						<span class="go">Read about it <Arrow /></span>
					</a>
				</li>
			{/each}
		</ul>
	</section>

	<section id="contact" class="sec wrap contact" aria-labelledby="h-contact">
		<Head n="10" title="Contact" id="h-contact" />
		<div class="grid">
			<p class="lead">{contact.intro}</p>
		</div>
		<div class="mail">
			<a class="email" href="mailto:{contact.email}" bind:this={mailEl}>{mailUser}<wbr />{mailHost}</a>
			<button class="btn copy" type="button" onclick={copyEmail}>{copied || 'Copy'}</button>
			<span class="sr" aria-live="polite">{copied}</span>
		</div>
		<ul class="links">
			<li>
				<span class="label">GitHub</span><a href={contact.github} rel="me noopener">github.com/SeanErn</a>
			</li>
			<li>
				<span class="label">LinkedIn</span><a href={contact.linkedin} rel="me noopener"
					>linkedin.com/in/seanernstes</a
				>
			</li>
			<li><span class="label">Based in</span><span>{contact.based.replace('Based in ', '')}</span></li>
		</ul>
	</section>
</main>

<Footer />

<style>
	/* rhythm: the big sections get a full breath above them; Education, Skills and Leadership are
	   follow-ons and sit closer */
	.sec {
		padding-top: clamp(88px, 14vh, 160px);
	}
	.sub {
		padding-top: clamp(56px, 9vh, 104px);
	}
	#welcome {
		padding-top: clamp(64px, 11vh, 120px);
	}
	.seclabel {
		display: flex;
		gap: 14px;
		color: var(--ink);
	}
	.seclabel span {
		min-width: 2.2em;
		color: var(--shock-text);
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: var(--gutter);
		margin-top: clamp(28px, 5vh, 56px);
	}
	.lead {
		grid-column: 1 / -1;
		max-width: 26em;
		font-family: var(--display);
		font-size: clamp(22px, 2.3vw, 36px);
		font-weight: 520;
		line-height: 1.22;
		letter-spacing: -0.015em;
	}
	.small-lead {
		font-size: clamp(21px, 1.9vw, 28px);
	}
	.body p + p {
		margin-top: 1em;
	}
	.cols {
		grid-column: 1 / -1;
		margin-top: 36px;
		max-width: 40em;
	}
	.about {
		margin-top: 0;
	}
	/* Sean found the text too far right in its old columns 3 to 12: it now starts flush with the headings */
	@media (min-width: 900px) {
		.cols {
			max-width: none;
			columns: 2;
			column-gap: var(--gutter);
		}
		.cols p {
			break-inside: avoid;
		}
	}
	.actions {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 40px;
	}

	/* Experience and Education: one ruled row per entry. Wide: dates | org and role | the line */
	.table {
		list-style: none;
		margin: clamp(32px, 6vh, 64px) 0 0;
		padding: 0;
		border-bottom: 2px solid var(--ink);
	}
	.entry {
		display: grid;
		grid-template-columns: 1fr;
		gap: 8px var(--gutter);
		padding: 22px 0 28px;
		border-top: 2px solid var(--ink);
	}
	.entry + .entry {
		border-top-width: 1px;
	}
	@media (min-width: 900px) {
		.entry {
			/* the date column never gets narrower than the longest date line */
			grid-template-columns: minmax(210px, 2fr) 4fr 6fr;
			align-items: baseline;
			padding: 26px 0 32px;
		}
		.when {
			white-space: nowrap;
		}
	}
	.when {
		color: var(--shock-text);
		font-variant-numeric: tabular-nums;
	}
	.who h3 {
		font-size: clamp(28px, 2.7vw, 42px);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1;
	}
	.role {
		margin-top: 8px;
		font-family: var(--display);
		font-size: clamp(18px, 1.5vw, 22px);
		font-weight: 600;
		letter-spacing: -0.015em;
		line-height: 1.25;
	}
	.place {
		margin-top: 6px;
		color: var(--ink-2);
	}
	.line {
		max-width: 34em;
		font-size: 17px;
		line-height: 1.55;
	}
	@media (max-width: 899px) {
		.line {
			margin-top: 6px;
		}
	}
	div.line p + p {
		margin-top: 0.8em;
	}

	/* Skills and Leadership side by side on wide screens */
	.spread {
		display: grid;
		grid-template-columns: 1fr;
		gap: 0 calc(var(--gutter) * 2);
	}
	@media (min-width: 1100px) {
		.spread {
			grid-template-columns: 1fr 1fr;
		}
	}
	.group {
		margin-top: clamp(24px, 4vh, 40px);
		padding-top: 16px;
		border-top: 2px solid var(--ink);
	}
	.group h3 {
		margin-bottom: 12px;
		color: var(--ink-2);
	}
	.intro {
		margin-top: clamp(24px, 4vh, 40px);
		max-width: 30em;
		font-family: var(--display);
		font-size: clamp(20px, 1.7vw, 26px);
		font-weight: 520;
		letter-spacing: -0.015em;
		line-height: 1.25;
	}
	.flow {
		list-style: none;
		margin: 0;
		padding: 0;
		font-family: var(--display);
		font-size: clamp(19px, 1.6vw, 24px);
		font-weight: 500;
		letter-spacing: -0.02em;
		line-height: 1.38;
	}
	.flow.small {
		font-size: clamp(18px, 1.4vw, 21px);
	}
	.flow li {
		display: inline;
	}
	.flow .where {
		font-family: var(--sans);
		font-size: 0.7em;
		font-weight: 400;
		letter-spacing: 0;
		color: var(--ink-2);
	}
	/* a one-word item never breaks inside itself ("CI/CD") */
	.flow li.one {
		white-space: nowrap;
	}
	.flow li:not(:last-child)::after {
		/* the no-break space keeps each slash on the line of the item before it */
		content: '\00a0/ ';
		color: var(--shock);
		font-weight: 300;
		white-space: normal;
	}
	.roles {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.roles li {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 8px 0;
		border-bottom: 1px solid var(--rule);
		font-family: var(--display);
		font-size: clamp(18px, 1.5vw, 22px);
		font-weight: 560;
		letter-spacing: -0.015em;
		line-height: 1.25;
	}
	.roles li:first-child {
		padding-top: 0;
	}
	.span {
		flex: none;
		font-weight: 400;
		color: var(--ink-2);
		font-variant-numeric: tabular-nums;
	}

	/* goals */
	.goals-steps {
		padding-top: clamp(40px, 8vh, 80px);
	}
	.steps {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: 1fr;
		gap: 28px var(--gutter);
	}
	@media (min-width: 700px) {
		.steps {
			grid-template-columns: 1fr 1fr;
		}
	}
	@media (min-width: 1100px) {
		.steps {
			grid-template-columns: repeat(4, 1fr);
		}
	}
	.steps li {
		border-top: 8px solid var(--shock);
		padding-top: 16px;
	}

	/* projects: the Discovery Project large, the other two as a pair under it */
	/* the FRC card shows the code-split diagram small, so only its box names stay */
	.card .cover :global(.cs .sub),
	.card .cover :global(.cs .where) {
		display: none;
	}
	.cover {
		overflow: hidden;
		aspect-ratio: 1100 / 641;
		background: var(--paper-2);
	}
	.cover img,
	.cover :global(svg) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transform: scale(var(--z));
		transition: transform 0.6s cubic-bezier(0.2, 0.7, 0, 1);
	}
	/* the CalcCharger board is a cut-out with no background of its own: all of it shows, on paper-2 */
	.cover.cut img {
		object-fit: contain;
		padding: clamp(16px, 6%, 56px);
	}
	.feature:hover .cover img,
	.card:hover .cover img,
	.card:hover .cover :global(svg) {
		transform: scale(calc(var(--z) * 1.06));
	}
	@media (prefers-reduced-motion: reduce) {
		.cover img,
		.cover :global(svg) {
			transition: none;
		}
	}
	.feature {
		display: grid;
		grid-template-columns: 1fr;
		gap: 24px var(--gutter);
		margin-top: 48px;
		padding-top: 28px;
		border-top: 2px solid var(--ink);
		color: inherit;
		text-decoration: none;
	}
	@media (min-width: 900px) {
		.feature {
			grid-template-columns: 7fr 5fr;
			align-items: end;
		}
	}
	.disc {
		color: var(--shock-text);
	}
	.ftext h3 {
		margin: 10px 0 14px;
		font-size: clamp(44px, 6vw, 96px);
		letter-spacing: -0.055em;
		font-weight: 820;
		line-height: 0.9;
	}
	.meta {
		margin-top: 14px;
		color: var(--ink-2);
		line-height: 1.6;
	}
	/* the meta line takes up any spare height, so each card's link lands at the bottom */
	.card .meta {
		flex: 1;
	}
	.card .go {
		align-self: flex-start;
	}
	.go {
		display: inline-block;
		margin-top: 20px;
		font-family: var(--display);
		font-weight: 700;
		font-size: 19px;
		border-bottom: 3px solid var(--shock);
	}
	.feature:hover .go,
	.card:hover .go {
		color: var(--shock-text);
	}
	.cards {
		list-style: none;
		margin: 48px 0 0;
		padding: 0;
		display: grid;
		grid-template-columns: 1fr;
		gap: 40px var(--gutter);
	}
	@media (min-width: 760px) {
		.cards {
			grid-template-columns: 1fr 1fr;
		}
	}
	/* a column, so "Read about it" sits on the same line across a row even when one card's meta runs longer */
	.card {
		display: flex;
		flex-direction: column;
		height: 100%;
		padding-top: 20px;
		border-top: 1px solid var(--ink);
		color: inherit;
		text-decoration: none;
	}
	.card h3 {
		margin: 20px 0 10px;
		font-size: clamp(26px, 2.4vw, 36px);
		letter-spacing: -0.035em;
		font-weight: 800;
		line-height: 1.05;
	}
	.card p:not(.meta) {
		max-width: 34em;
	}

	/* contact */
	.contact {
		padding-bottom: 40px;
	}
	/* the address, then the Copy button beside it (or under it, when the address fills the line) */
	.mail {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 16px 24px;
		margin-top: 48px;
	}
	/* looser tracking than the headings, so "rn" in the address never reads as "m"; the <wbr> before
	   the @ is the only place it can wrap */
	.email {
		display: inline-block;
		min-width: 0;
		font-family: var(--display);
		font-weight: 800;
		font-size: clamp(30px, 7.6vw, 136px);
		letter-spacing: -0.025em;
		line-height: 1;
		text-decoration: none;
		border-bottom: clamp(4px, 0.6vw, 10px) solid var(--shock);
	}
	.email:hover {
		color: var(--shock-text);
	}
	.copy {
		flex: none;
		min-width: 6.5em;
		justify-content: center;
		cursor: pointer;
	}
	.links {
		list-style: none;
		margin: 48px 0 0;
		padding: 0;
		display: grid;
		grid-template-columns: 1fr;
		gap: 0 var(--gutter);
	}
	@media (min-width: 900px) {
		.links {
			grid-template-columns: repeat(3, 1fr);
		}
	}
	.links li {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 16px 0;
		border-top: 1px solid var(--ink);
		font-family: var(--display);
		font-size: clamp(20px, 1.8vw, 26px);
		font-weight: 600;
		letter-spacing: -0.02em;
	}
	.links .label {
		color: var(--ink-2);
		letter-spacing: 0.09em;
	}
</style>
