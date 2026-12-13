<script lang="ts">
  import { navigation } from '#lib/content/navigation.ts'
</script>

{#each navigation as { href, label } (href)}
  <a {href} aria-current={href === '#home' ? 'page' : undefined}>{label}</a>
{/each}
