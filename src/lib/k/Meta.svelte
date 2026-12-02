<script lang="ts">
	/**
	 * A page's <title>, meta description, canonical link and link-preview tags (Open Graph and the
	 * Twitter card), so a link pasted into LinkedIn, Slack or an email shows a title, a line and a
	 * picture. Absolute URLs come from siteOrigin in site.ts plus the page's own path (base included).
	 * `noindex` pages get the robots tag and no canonical link.
	 * `image` is a 1200x630 JPG under static/ (no leading slash); it defaults to the photo card.
	 * `person` adds schema.org Person structured data (JSON-LD). Only the home page sets it.
	 */
	import { asset } from '$app/paths';
	import { page } from '$app/state';
	import { person as me } from '../content';
	import { siteOrigin } from './site';

	let {
		title,
		description,
		type = 'website',
		noindex = false,
		image = 'og-card.jpg',
		imageAlt = 'Sean Ernstes standing on stone steps outside, smiling.',
		person = false
	}: {
		title: string;
		description: string;
		type?: 'website' | 'article' | 'profile';
		noindex?: boolean;
		image?: Parameters<typeof asset>[0];
		imageAlt?: string;
		person?: boolean;
	} = $props();

	const url = $derived(new URL(page.url.pathname, siteOrigin).href);
	// asset() can give a path relative to the page (../og-card.jpg), so resolve it against the page's URL
	const imageUrl = $derived(new URL(asset(image), url).href);

	// No phone number, on purpose. "<" is escaped so the JSON can never close the script tag.
	const personLd = $derived(
		person
			? JSON.stringify({
					'@context': 'https://schema.org',
					'@type': 'Person',
					name: me.name,
					url: siteOrigin,
					jobTitle: 'Software Engineer',
					worksFor: { '@type': 'Organization', name: 'Speechify', url: 'https://speechify.com' },
					affiliation: { '@type': 'CollegeOrUniversity', name: 'Georgia Institute of Technology' },
					sameAs: [me.github, me.linkedin],
					email: me.email
				}).replace(/</g, '\\u003c')
			: ''
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if noindex}
		<meta name="robots" content="noindex" />
	{:else}
		<link rel="canonical" href={url} />
	{/if}
	<meta property="og:site_name" content="Sean Ernstes" />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={imageAlt} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={imageAlt} />
	{#if personLd}
		{@html `<script type="application/ld+json">${personLd}</script>`}
	{/if}
</svelte:head>
