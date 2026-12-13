<script lang="ts">
  import { projects, type Project } from '#lib/content/projects.ts'
  import { viewProject } from '#lib/state/showcase.svelte.ts'
  import Icon from '../ui/Icon.svelte'
  import SectionTitle from '../ui/SectionTitle.svelte'
</script>

{#snippet view(id: Project['id'])}
  {@const index = projects.findIndex(project => project.id === id)}
  <button aria-haspopup="dialog" onclick={() => viewProject(index, true)}>View {projects[index].name} <Icon name="external" /></button>
{/snippet}

<section class="services chapter" id="services" tabindex="-1" aria-labelledby="services-title">
  <div class="chapter-inner">
    <div class="chapter-heading">
      <SectionTitle id="services-title">Services</SectionTitle>
      <a class="all-work" href="#contact">Start a project <Icon name="arrow" /></a>
    </div>
    <div class="offerings">
      <div class="layers" aria-hidden="true"></div>
      <article class="service">
        <svg class="service-symbol" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M4 31C4 15 15 5 32 5M4 15V5h10"/>
          <rect x="1" y="30" width="6" height="6"/><rect x="30" y="2" width="6" height="6"/>
          <path d="m18 18 18 6-7 3 6 6-3 3-6-6-3 7z"/>
        </svg>
        <h3>Interface design</h3>
        <p>I design interfaces for complex tasks like planning surgery in 3D.</p>
        {@render view('spiralflow')}
      </article>
      <article class="service">
        <svg class="service-symbol" viewBox="0 0 40 40" aria-hidden="true">
          <path d="m11 11-9 9 9 9M29 11l9 9-9 9M24 4l-8 32"/>
        </svg>
        <h3>Web apps &amp; APIs</h3>
        <p>I build web apps and APIs that keep live data in sync across devices.</p>
        {@render view('tempbid')}
      </article>
      <article class="service">
        <svg class="service-symbol" viewBox="0 0 40 40" aria-hidden="true">
          <rect x="8" y="2" width="23" height="36" rx="5"/><path d="M17 7h5m-5 26h5M3 21h10l4-6 5 11 4-7 2 2h9"/>
        </svg>
        <h3>Mobile apps</h3>
        <p>I build iOS, Android and smartwatch apps that run AI models locally.</p>
        {@render view('vitapulse')}
      </article>
      <article class="service">
        <svg class="service-symbol" viewBox="0 0 40 40" aria-hidden="true">
          <rect x="2" y="5" width="36" height="25" rx="3"/>
          <path d="M2 12h36M7 8.5h.1m4 0h.1m4 0h.1M17 30l-1 6h8l-1-6M12 36h16"/>
        </svg>
        <h3>Desktop software</h3>
        <p>I connect sensors to native Mac and Windows apps for live analysis.</p>
        {@render view('spectrumx')}
      </article>
    </div>
  </div>
</section>
