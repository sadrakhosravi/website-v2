<script lang="ts">
  import '#lib/styles/project.css'
  import { page } from '$app/state'
  import * as site from '#lib/content/site.ts'
  import { projectPath, projects, srcset } from '#lib/content/projects.ts'
  import Head from '#lib/components/layout/Head.svelte'
  import PageFooter from '#lib/components/layout/PageFooter.svelte'
  import PageHeader from '#lib/components/layout/PageHeader.svelte'
  import Device from '#lib/components/ui/Device.svelte'
  import Icon from '#lib/components/ui/Icon.svelte'
  import SectionTitle from '#lib/components/ui/SectionTitle.svelte'

  const index = $derived(projects.findIndex(({ id }) => id === page.params.id))
  const project = $derived(projects[index])
  const next = $derived(projects[(index + 1) % projects.length])
  const path = $derived(projectPath(project.id))
  const title = $derived(`${project.name}: ${project.summary}`)
  const image = $derived(site.card(project.id, `${title}, by ${site.name}. ${(project.figure ?? project).alt}`))
</script>

<!-- `npm run cards` redraws the share card, static/og/<id>.jpg, after the name, summary or screenshot changes. -->
<Head title="{title} — {site.name}" description={project.description} {path} type="article" {image} trail={[{ name: 'Work', path: '/work/' }, { name: project.name, path }]} schema={[
  {
    '@type': 'Article',
    '@id': `${site.origin}${path}#article`,
    headline: title,
    description: project.description,
    url: site.origin + path,
    image: site.origin + project.src,
    inLanguage: 'en',
    author: { '@id': site.personId },
    about: { '@id': `${site.origin}${path}#project` },
  },
  {
    '@type': 'CreativeWork',
    '@id': `${site.origin}${path}#project`,
    name: project.name,
    description: project.detail,
    url: site.origin + path,
    sameAs: project.link?.url,
    image: site.origin + project.src,
    keywords: project.stack.join(', '),
    author: { '@id': site.personId },
  },
]} />

<!-- Every link here is a full page load: the home page's particle engine keeps its window listeners for the life of the document. -->
<main class="project-page" data-sveltekit-reload>
  <section class="showcase project-hero" aria-labelledby="project-title">
    <div class="work-inner">
      <PageHeader />
      <div class="showcase-body">
        <div class="project-info">
          <a class="back" href="/work/"><Icon name="arrow" />All work</a>
          <h1 id="project-title" data-morph="title-{project.id}">{project.name}</h1>
          <p>{project.caption}</p>
          {#if project.link}
            <a class="pill view-project" href={project.link.url} target="_blank" rel="noopener noreferrer">{project.link.label} <Icon name="external" /></a>
          {/if}
        </div>
        <div class="project-art">
          <span class="device-layer" aria-hidden="true">
            <Device computer={project.phones ? undefined : project} phones={project.phones ? project : undefined} showPhones={project.phones ?? false} fetchpriority="high" />
          </span>
        </div>
      </div>
      <dl class="facts">
        <div><dt>Role</dt><dd>{project.role}</dd></div>
        {#if project.year}<div><dt>Year</dt><dd>{project.year}</dd></div>{/if}
        <div><dt>Platform</dt><dd>{project.platform}</dd></div>
        <div><dt>Built with</dt><dd>{project.stack.join(', ')}</dd></div>
      </dl>
    </div>
  </section>

  <section class="chapter overview" aria-labelledby="overview-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="overview-title">Overview</SectionTitle>
      </div>
      <div class="overview-body">
        <p class="summary">{project.detail}</p>
        <ol class="highlights">
          {#each project.highlights as { title, text } (title)}
            <li><h3>{title}</h3><p>{text}</p></li>
          {/each}
        </ol>
        <figure class="plate">
          <div class="shot" class:cutout={project.phones}>
            <!-- Never past the image's own size, which the phone screenshots are shown at. -->
            <img sizes="min(90vw, {project.width}px)" srcset={srcset(project)} src={project.src} width={project.width} height={project.height} alt={project.alt}
              loading="lazy" decoding="async" />
          </div>
          {#if project.note}<figcaption>{project.note}</figcaption>{/if}
        </figure>
      </div>
    </div>
  </section>

  {#if project.steps}
    <section class="chapter how" aria-labelledby="how-title">
      <div class="chapter-inner">
        <div class="chapter-heading">
          <SectionTitle id="how-title">How it works</SectionTitle>
        </div>
        <div class="overview-body">
          <ol class="steps">
            {#each project.steps as { title, text } (title)}
              <li><h3>{title}</h3><p>{text}</p></li>
            {/each}
          </ol>
          {#if project.figure}
            {@const { src, width, height, alt, caption } = project.figure}
            <figure class="plate">
              <div class="shot"><img sizes="90vw" srcset={srcset(project.figure)} {src} {width} {height} {alt} loading="lazy" decoding="async" /></div>
              <figcaption>{caption}</figcaption>
            </figure>
          {/if}
        </div>
      </div>
    </section>
  {/if}

  {#if project.results}
    <section class="chapter impact" aria-labelledby="results-title">
      <div class="chapter-inner">
        <div class="chapter-heading">
          <SectionTitle id="results-title">Results</SectionTitle>
        </div>
        <ul class="results">
          {#each project.results as { value, title, text } (title)}
            <li><h3><span class="value">{value}</span> {title}</h3><p>{text}</p></li>
          {/each}
        </ul>
      </div>
    </section>
  {/if}

  <section class="closing chapter next" aria-labelledby="next-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="next-title">Next project</SectionTitle>
        <a class="back" href="/work/"><Icon name="arrow" />All work</a>
      </div>
      <div class="next-body">
        <a class="next-link" href={projectPath(next.id)}><span data-morph="title-{next.id}">{next.name}</span><span class="round"><Icon name="arrow" /></span></a>
        <p>{next.caption}</p>
      </div>
      <PageFooter />
    </div>
  </section>
</main>
