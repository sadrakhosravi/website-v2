<script lang="ts">
  import Head from '#lib/components/layout/Head.svelte'
  import Sculpture from '#lib/components/layout/Sculpture.svelte'
  import Hero from '#lib/components/sections/Hero.svelte'
  import Work from '#lib/components/sections/Work.svelte'
  import Impact from '#lib/components/sections/Impact.svelte'
  import About from '#lib/components/sections/About.svelte'
  import Experience from '#lib/components/sections/Experience.svelte'
  import Services from '#lib/components/sections/Services.svelte'
  import AppliedAI from '#lib/components/sections/AppliedAI.svelte'
  import Factory from '#lib/components/sections/Factory.svelte'
  import CaseStudies from '#lib/components/sections/CaseStudies.svelte'
  import Contact from '#lib/components/sections/Contact.svelte'
  import ProjectViewer from '#lib/components/dialogs/ProjectViewer.svelte'
  import MobileMenu from '#lib/components/dialogs/MobileMenu.svelte'
  import ArchiveDialog from '#lib/components/dialogs/ArchiveDialog.svelte'
</script>

<Head />
<main>
  <Sculpture />
  <Hero />
  <Work />
  <Impact />
  <About />
  <Experience />
  <Services />
  <AppliedAI />
  <Factory />
  <CaseStudies />
  <Contact />
</main>
<ProjectViewer />
<MobileMenu />
<ArchiveDialog />
