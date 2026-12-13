<script lang="ts">
  import fontUrl from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url'
  import * as site from '#lib/content/site.ts'

  interface Props {
    title?: string
    description?: string
    /** This page's root-relative path, for the canonical and og:url. */
    path?: string
    type?: 'profile' | 'article'
    /** This page's schema.org node; every page also gets the Person node. */
    schema?: Record<string, unknown>
  }

  let {
    title = site.title,
    description = site.description,
    path = '/',
    type = 'profile',
    schema = {
      '@type': 'WebSite',
      '@id': `${site.url}#website`,
      url: site.url,
      name: site.name,
      description: site.description,
      publisher: { '@id': site.personId },
    },
  }: Props = $props()

  const url = $derived(site.origin + path)
  // "<" escaped so no string in the data can close the script element early.
  const jsonLd = $derived(JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      schema,
      {
        '@type': 'Person',
        '@id': site.personId,
        name: site.name,
        givenName: site.givenName,
        familyName: site.familyName,
        url: site.url,
        image: site.image.url,
        jobTitle: site.jobTitle,
        email: site.email,
        address: {
          '@type': 'PostalAddress',
          addressLocality: site.address.locality,
          addressRegion: site.address.region,
          addressCountry: site.address.country,
        },
        alumniOf: { '@type': 'CollegeOrUniversity', name: site.alumniOf },
        sameAs: site.socials.map(({ url }) => url),
      },
    ],
  }).replaceAll('<', '\\u003c'))
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <meta name="author" content={site.name} />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href={url} />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="preload" as="font" type="font/woff2" crossorigin="anonymous" href={fontUrl} />

  <meta property="og:type" content={type} />
  {#if type === 'profile'}
    <meta property="profile:first_name" content={site.givenName} />
    <meta property="profile:last_name" content={site.familyName} />
  {/if}
  <meta property="og:site_name" content={site.name} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={url} />
  <meta property="og:locale" content="en_US" />
  <meta property="og:image" content={site.image.url} />
  <meta property="og:image:type" content={site.image.type} />
  <meta property="og:image:width" content={String(site.image.width)} />
  <meta property="og:image:height" content={String(site.image.height)} />
  <meta property="og:image:alt" content={site.image.alt} />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={site.image.url} />
  <meta name="twitter:image:alt" content={site.image.alt} />

  {@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>
