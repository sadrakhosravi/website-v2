<script lang="ts">
  import { roles } from '#lib/content/experience.ts'
  import * as site from '#lib/content/site.ts'

  interface Props {
    title?: string
    description?: string
    /** This page's root-relative path, for the canonical and og:url. */
    path?: string
    type?: 'profile' | 'article' | 'website'
    /** False keeps the page out of search results. */
    index?: boolean
    /** The pages from Home down to this one, for the breadcrumb in search results. */
    trail?: { name: string; path: string }[]
    /** This page's schema.org nodes; every page also gets the Person node. */
    schema?: Record<string, unknown>[]
    /** The share card; project pages pass their own. */
    image?: typeof site.image
  }

  let {
    title = site.title,
    description = site.description,
    path = '/',
    type = 'profile',
    index = true,
    trail = [],
    schema = [
      {
        '@type': 'WebSite',
        '@id': `${site.url}#website`,
        url: site.url,
        name: site.name,
        alternateName: 'sadrakhosravi.com',
        description: site.description,
        publisher: { '@id': site.personId },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${site.url}#profilepage`,
        url: site.url,
        name: site.title,
        isPartOf: { '@id': `${site.url}#website` },
        mainEntity: { '@id': site.personId },
      },
    ],
    image = site.image,
  }: Props = $props()

  const url = $derived(site.origin + path)
  const employer = roles.find(({ period }) => period.endsWith('now'))
  // "<" escaped so no string in the data can close the script element early.
  const jsonLd = $derived(JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      ...schema,
      ...(trail.length ? [{
        '@type': 'BreadcrumbList',
        itemListElement: [{ name: 'Home', path: '/' }, ...trail].map(({ name, path }, index) => ({
          '@type': 'ListItem', position: index + 1, name, item: site.origin + path,
        })),
      }] : []),
      {
        '@type': 'Person',
        '@id': site.personId,
        name: site.name,
        givenName: site.givenName,
        familyName: site.familyName,
        url: site.url,
        image: site.portrait,
        jobTitle: site.jobTitle,
        worksFor: employer && { '@type': 'Organization', name: employer.company },
        description: site.byline,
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
  <meta name="robots" content={index ? 'index, follow, max-image-preview:large' : 'noindex, follow'} />
  <link rel="canonical" href={url} />
  <link rel="icon" href="/favicon.ico" sizes="64x64" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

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
  <meta property="og:image" content={image.url} />
  <meta property="og:image:type" content={image.type} />
  <meta property="og:image:width" content={String(image.width)} />
  <meta property="og:image:height" content={String(image.height)} />
  <meta property="og:image:alt" content={image.alt} />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={image.url} />
  <meta name="twitter:image:alt" content={image.alt} />

  {@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>
