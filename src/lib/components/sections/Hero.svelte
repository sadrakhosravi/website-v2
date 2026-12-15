<script lang="ts">
  import { familyName, givenName, jobTitle, name } from '#lib/content/site.ts'
  import { dialogs } from '#lib/state/dialogs.svelte.ts'
  import Icon from '../ui/Icon.svelte'
  import NavLinks from '../ui/NavLinks.svelte'
  import ThemeToggle from '../ui/ThemeToggle.svelte'
  import SocialLinks from '../ui/SocialLinks.svelte'
  import MotionToggle from '../ui/MotionToggle.svelte'

  let menuToggle: HTMLButtonElement

  // The toggle has no width in the desktop layout, which has no menu to keep open.
  function closeMenuOnDesktop() {
    if (dialogs.menu && !menuToggle.offsetWidth) dialogs.menu = false
  }
</script>

<svelte:window onresize={closeMenuOnDesktop} />

<div class="experience" id="home" tabindex="-1">
  <div class="stage">
    <header>
      <a class="brand" href="#home" aria-label="{name}, home" data-morph="brand">
        <img src="/monogram.svg" width="60" height="32" alt="" />
      </a>
      <nav aria-label="Main" class="main-nav">
        <NavLinks />
      </nav>
      <div class="header-actions" data-morph="header-actions">
        <ThemeToggle />
        <a class="pill contact" href="#contact">
          Get in touch <Icon name="external" />
        </a>
        <button class="menu-toggle" aria-label="Open menu" aria-controls="menu" aria-expanded={dialogs.menu}
          bind:this={menuToggle} onclick={() => (dialogs.menu = true)}>
          <span></span><span></span>
        </button>
      </div>
    </header>

    <section class="intro" aria-labelledby="name">
      <h1 id="name"><span>{givenName}<Icon name="asterisk" class="spark" viewBox="0 0 64 64" /></span> <span>{familyName}</span></h1>
      <p class="role">{jobTitle}</p>
      <p class="location">Based in Vancouver, Canada</p>
      <div class="actions">
        <a class="pill work" href="#work">View work <Icon name="arrow" /></a>
        <SocialLinks />
      </div>
    </section>

    <div class="art" role="img" aria-label="{name} wearing sunglasses, drawn in blue particles">
      <span class="origin"></span>
    </div>

    <div class="controls">
      <a class="scroll-hint" href="#work">
        <span class="scroll-icon"><Icon name="arrow" /></span>
        Scroll to explore
      </a>
      <MotionToggle />
    </div>
  </div>
</div>
