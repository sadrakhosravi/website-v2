<script lang="ts">
  import { socials } from '#lib/content/site.ts'

  // Brand marks, keyed by the labels in site.ts.
  const marks: Record<(typeof socials)[number]['label'], { d: string, 'fill-rule'?: 'evenodd' }> = {
    GitHub: { d: 'M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.2 1.77 1.2 1.04 1.77 2.72 1.26 3.39.97.1-.75.4-1.26.74-1.55-2.58-.3-5.29-1.29-5.29-5.73 0-1.27.45-2.3 1.2-3.12-.12-.29-.52-1.47.12-3.08 0 0 .98-.31 3.2 1.19a11.05 11.05 0 0 1 5.8 0c2.22-1.5 3.2-1.19 3.2-1.19.64 1.61.24 2.79.12 3.08.75.82 1.2 1.85 1.2 3.12 0 4.46-2.72 5.43-5.3 5.72.42.36.79 1.07.79 2.15v3.19c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z' },
    LinkedIn: { 'fill-rule': 'evenodd', d: 'M3.15 1.3h17.7c1 0 1.85.8 1.85 1.8v17.8c0 1-.85 1.8-1.85 1.8H3.15c-1 0-1.85-.8-1.85-1.8V3.1c0-1 .85-1.8 1.85-1.8ZM6.06 4.13a1.86 1.86 0 1 0 0 3.72 1.86 1.86 0 0 0 0-3.72ZM4.46 9.3h3.2v10.15h-3.2ZM9.67 9.3h3.04v1.39h.04c.43-.8 1.47-1.65 3.02-1.65 3.23 0 3.82 2.13 3.82 4.9v5.51h-3.17v-4.9c0-1.17-.02-2.68-1.63-2.68-1.64 0-1.9 1.28-1.9 2.6v4.98H9.67Z' },
  }
</script>

{#each socials as { label, url } (url)}
  <a href={url} class="social" aria-label={label} target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={marks[label].d} fill-rule={marks[label]['fill-rule']} /></svg>
  </a>
{/each}
