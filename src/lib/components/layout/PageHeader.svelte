<script lang="ts">
  import { name } from '#lib/content/site.ts'
  import Icon from '../ui/Icon.svelte'
  import ThemeToggle from '../ui/ThemeToggle.svelte'
</script>

<!-- The top bar of every page except home, inside its dark hero (.project-hero in project.css). -->
<header>
  <a class="brand" href="/" aria-label="{name}, home" data-morph="brand">
    <img src="/monogram.svg" width="60" height="32" alt="" />
  </a>
  <div class="header-actions" data-morph="header-actions">
    <ThemeToggle />
    <a class="pill contact" href="/#contact">Get in touch <Icon name="external" /></a>
  </div>
</header>
