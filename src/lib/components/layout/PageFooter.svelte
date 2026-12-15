<script lang="ts">
  import { email, name, socials } from '#lib/content/site.ts'
  import Icon from '../ui/Icon.svelte'
</script>

<!-- The last row of every page except home, inside its dark closing section (.closing.next in project.css). -->
<footer>
  <small>© {new Date().getFullYear()} {name}</small>
  <a class="email-link" href="mailto:{email}">{email}</a>
  <div class="networks">
    {#each socials as { label, url } (url)}
      <a href={url} target="_blank" rel="noopener noreferrer">{label} <Icon name="external" /></a>
    {/each}
  </div>
</footer>
