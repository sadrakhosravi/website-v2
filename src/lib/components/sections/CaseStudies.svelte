<script lang="ts">
  import '#lib/styles/project.css'
  import '#lib/styles/work-index.css'
  import { featured, projectPath, projects, srcset } from '#lib/content/projects.ts'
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
      {#each projects.slice(featured.length) as project (project.id)}
        {@const { id, name, caption, src, width, height, alt } = project}
        <li>
          <h3 data-morph="title-{id}"><a href={projectPath(id)}>{name}</a></h3>
          <figure class="shot"><img sizes="(max-aspect-ratio: 9/10) 88vw, (max-width: 900px) and (max-aspect-ratio: 3/2) 88vw, 44vw" srcset={srcset(project)} {src} {width} {height} {alt} loading="lazy" decoding="async" /></figure>
          <p>{caption}</p>
        </li>
      {/each}
    </ul>
  </div>
</section>
