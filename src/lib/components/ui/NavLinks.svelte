<script lang="ts">
  import { navigation } from '#lib/content/navigation.ts'
</script>

{#each navigation as { href, label } (href)}
  <a {href}>{label}</a>
{/each}
