<script lang="ts">
  import '#lib/styles/project.css'
  import '#lib/styles/work-index.css'
  import { featured, projectPath, projects } from '#lib/content/projects.ts'
  import Icon from '../ui/Icon.svelte'
  import SectionTitle from '../ui/SectionTitle.svelte'
</script>

<!-- The projects the showcase leaves out, as the cards /work/ uses. Full page loads: the particle engine keeps its window listeners for the life of the document. -->
<section class="cases work-index chapter" id="cases" tabindex="-1" aria-labelledby="cases-title" data-sveltekit-reload>
  <div class="chapter-inner">
    <div class="chapter-heading">
      <SectionTitle id="cases-title">More case studies</SectionTitle>
      <a class="all-work" href="/work/">All work <Icon name="arrow" /></a>
    </div>
    <ul class="work-list">
      {#each projects.slice(featured.length) as { id, name, caption, src, width, height, alt } (id)}
        <li>
          <h3 data-morph="title-{id}"><a href={projectPath(id)}>{name}</a></h3>
          <figure class="shot"><img {src} {width} {height} {alt} loading="lazy" decoding="async" /></figure>
          <p>{caption}</p>
        </li>
      {/each}
    </ul>
  </div>
</section>
