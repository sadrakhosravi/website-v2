<script lang="ts">
  import { roles } from '#lib/content/experience.ts'
  import Icon from '../ui/Icon.svelte'
  import SectionTitle from '../ui/SectionTitle.svelte'
</script>

<section class="career chapter" id="experience" tabindex="-1" aria-labelledby="career-title">
  <div class="chapter-inner">
    <div class="chapter-heading">
      <SectionTitle id="career-title">Experience</SectionTitle>
      <!-- A full page load: the particle engine keeps its window listeners for the life of the document. -->
      <a class="all-work" href="/resume/" data-sveltekit-reload>Résumé <Icon name="arrow" /></a>
    </div>
    <div class="career-body">
      <div class="roles">
        {#each roles as { company, period, title, text }, index (company)}
          <details name="roles" open={index === 0}>
            <summary><span>{company}</span><span class="period">{period}</span></summary>
            <div class="role-detail">
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </details>
        {/each}
      </div>
      <div class="helix" aria-hidden="true"></div>
    </div>
    <div class="career-links">
      <a class="pill write" href="#contact">Get in touch <Icon name="external" /></a>
      <a class="scroll-hint" href="#services">Services<span class="scroll-icon"><Icon name="arrow" /></span></a>
    </div>
  </div>
</section>
