<script lang="ts">
  const links = [
    ['#home', 'Home'],
    ['#work', 'Work'],
    ['#impact', 'Impact'],
    ['#about', 'About'],
    ['#experience', 'Experience'],
    ['#services', 'Services'],
    ['#ai', 'Applied AI'],
    ['#factory', 'Factory'],
  ] as const
</script>

{#each links as [href, label] (href)}
  <a {href} aria-current={href === '#home' ? 'page' : undefined}>{label}</a>
{/each}
