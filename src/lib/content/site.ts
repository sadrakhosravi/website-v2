// Production origin: every absolute URL in the head, robots.txt and sitemap.xml is built from it.
export const origin = 'https://sadrakhosravi.com'
export const url = `${origin}/`
// The schema.org Person every page's structured data points to.
export const personId = `${url}#person`

export const name = 'Sadra Khosravi'
export const givenName = 'Sadra'
export const familyName = 'Khosravi'
export const title = 'Sadra Khosravi — Software Engineer in Vancouver, Canada'
export const description =
  'Sadra Khosravi, software engineer in Vancouver. At Rio Tinto, I made 5M+ documents searchable. I also build applied AI and biosensing software.'
export const jobTitle = 'Software Engineer'
// The Person's schema.org description, shown as the byline in Google's profile features.
export const byline = 'Software engineer in Vancouver, Canada, working in applied AI, search, biosensing and real-time software.'
export const address = { locality: 'Vancouver', region: 'BC', country: 'CA' }
export const email = 'hello@sadrakhosravi.com'
export const alumniOf = 'University of British Columbia'
export const socials = [
  { label: 'GitHub', url: 'https://github.com/sadrakhosravi' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/sadrakh/' },
] as const

/** A share card in static/og/; tools/share-cards.js draws them all. */
export const card = (id: string, alt: string) => ({ url: `${origin}/og/${id}.jpg`, type: 'image/jpeg', width: 1200, height: 630, alt })
export const image = card('sadra-khosravi',
  'Sadra Khosravi, Software Engineer, Vancouver, Canada, beside a portrait in sunglasses drawn in blue particles on a dark background')
/** The portrait alone, for search engines: Google advises against pictures with text there. */
export const portrait = `${origin}/og/portrait.jpg`
