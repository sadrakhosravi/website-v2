<script lang="ts">
  import { name } from '#lib/content/site.ts'
  import { dialogs } from '#lib/state/dialogs.svelte.ts'
  import Icon from '../ui/Icon.svelte'
  import NavLinks from '../ui/NavLinks.svelte'
  import SocialLinks from '../ui/SocialLinks.svelte'

  let menu: HTMLDialogElement

  $effect(() => {
    if (dialogs.menu) menu.showModal()
    else menu.close()
  })
</script>

<dialog id="menu" aria-label="Site menu" bind:this={menu} onclose={() => (dialogs.menu = false)}
  onclick={event => { if (event.target instanceof Element && event.target.closest('a, button')) menu.close() }}>
  <div class="menu-header">
    <img src="/monogram.svg" width="49" height="26" alt={name} />
    <!-- svelte-ignore a11y_autofocus -->
    <button class="menu-toggle close" aria-label="Close menu" autofocus><span></span><span></span></button>
  </div>
  <nav aria-label="Mobile"><NavLinks /></nav>
  <div class="actions">
    <a class="pill work" href="#contact">Get in touch <Icon name="external" /></a>
    <SocialLinks />
  </div>
</dialog>
