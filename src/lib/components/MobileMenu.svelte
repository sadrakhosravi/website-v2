<script lang="ts">
  import NavLinks from './NavLinks.svelte'
  import SocialLinks from './SocialLinks.svelte'
</script>

<dialog id="menu" aria-label="Site menu">
  <div class="menu-header">
    <img src="/monogram.svg" width="49" height="26" alt="Sadra Khosravi" />
    <!-- svelte-ignore a11y_autofocus -->
    <button class="menu-toggle close" aria-label="Close menu" autofocus><span></span><span></span></button>
  </div>
  <nav aria-label="Mobile"><NavLinks /></nav>
  <div class="actions">
    <a class="pill work" href="#contact">Get in touch <svg aria-hidden="true"><use href="#external" /></svg></a>
    <SocialLinks />
  </div>
</dialog>
