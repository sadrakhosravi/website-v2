<script lang="ts">
  import '#lib/styles/style.css'
  import '#lib/styles/work.css'
  import '#lib/styles/chapters.css'
  import '#lib/styles/archive.css'
  import '#lib/styles/closing.css'
  import '#lib/styles/engineering.css'
  import { onMount } from 'svelte'
  import { init } from '#lib/main.ts'
  import Head from '#lib/components/Head.svelte'
  import Symbols from '#lib/components/Symbols.svelte'
  import Hero from '#lib/components/Hero.svelte'
  import Work from '#lib/components/Work.svelte'
  import Impact from '#lib/components/Impact.svelte'
  import About from '#lib/components/About.svelte'
  import Experience from '#lib/components/Experience.svelte'
  import Services from '#lib/components/Services.svelte'
  import AppliedAI from '#lib/components/AppliedAI.svelte'
  import Factory from '#lib/components/Factory.svelte'
  import Contact from '#lib/components/Contact.svelte'
  import ProjectViewer from '#lib/components/ProjectViewer.svelte'
  import MobileMenu from '#lib/components/MobileMenu.svelte'
  import ArchiveDialog from '#lib/components/ArchiveDialog.svelte'

  onMount(init)
</script>

<Head />
<Symbols />
<main>
  <canvas id="sculpture" aria-hidden="true"></canvas>
  <Hero />
  <Work />
  <Impact />
  <About />
  <Experience />
  <Services />
  <AppliedAI />
  <Factory />
  <Contact />
</main>
<ProjectViewer />
<MobileMenu />
<ArchiveDialog />
