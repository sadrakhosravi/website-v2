<script lang="ts">
  import NavLinks from './NavLinks.svelte'
  import ThemeToggle from './ThemeToggle.svelte'
  import SocialLinks from './SocialLinks.svelte'
  import MotionToggle from './MotionToggle.svelte'
</script>

<div class="experience" id="home" tabindex="-1">
  <div class="stage">
    <header>
      <a class="brand" href="#home" aria-label="Sadra Khosravi, home">
        <img src="/monogram.svg" width="60" height="32" alt="" />
      </a>
      <nav aria-label="Main" class="main-nav">
        <NavLinks />
      </nav>
      <div class="header-actions">
        <ThemeToggle />
        <a class="pill contact" href="#contact">
          Get in touch <svg aria-hidden="true"><use href="#external" /></svg>
        </a>
        <button class="menu-toggle" aria-label="Open menu" aria-controls="menu" aria-expanded="false">
          <span></span><span></span>
        </button>
      </div>
    </header>

    <section class="intro" aria-labelledby="name">
      <h1 id="name"><span>Sadra<svg class="spark" viewBox="0 0 64 64" aria-hidden="true">
        <use href="#asterisk" />
      </svg></span> <span>Khosravi</span></h1>
      <p class="role">Software Engineer</p>
      <p class="location">Based in Vancouver, Canada</p>
      <div class="actions">
        <a class="pill work" href="#work">View work <svg aria-hidden="true"><use href="#arrow" /></svg></a>
        <SocialLinks />
      </div>
    </section>

    <div class="art" role="img" aria-label="Sadra Khosravi wearing sunglasses, drawn in blue particles">
      <span class="origin"></span>
    </div>

    <div class="controls">
      <a class="scroll-hint" href="#work">
        <span class="scroll-icon"><svg aria-hidden="true"><use href="#arrow" /></svg></span>
        Scroll to explore
      </a>
      <MotionToggle />
    </div>
  </div>
</div>
