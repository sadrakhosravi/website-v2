<script lang="ts">
  import '#lib/styles/project.css'
  import { page } from '$app/state'
  import * as site from '#lib/content/site.ts'
  import { projectPath, projects } from '#lib/content/projects.ts'
  import Head from '#lib/components/layout/Head.svelte'
  import Device from '#lib/components/ui/Device.svelte'
  import Icon from '#lib/components/ui/Icon.svelte'
  import SectionTitle from '#lib/components/ui/SectionTitle.svelte'
  import ThemeToggle from '#lib/components/ui/ThemeToggle.svelte'

  const index = $derived(projects.findIndex(({ id }) => id === page.params.id))
  const project = $derived(projects[index])
  const next = $derived(projects[(index + 1) % projects.length])
  const path = $derived(projectPath(project.id))
</script>

<!-- static/og/<id>.jpg is a 1200x630 dark-mode screenshot of this page's hero: re-shoot it when the caption or facts change. -->
<Head title="{project.name}: {project.summary} — {site.name}" description={project.description} {path} type="article" schema={[{
  '@type': 'CreativeWork',
  '@id': `${site.origin}${path}#project`,
  name: project.name,
  description: project.detail,
  url: site.origin + path,
  image: site.origin + project.src,
  keywords: project.stack.join(', '),
  author: { '@id': site.personId },
}]}
  image={{ url: `${site.origin}/og/${project.id}.jpg`, type: 'image/jpeg', width: 1200, height: 630, alt: `${project.alt}, with the caption “${project.caption}”` }} />

<!-- Every link here is a full page load: the home page's particle engine keeps its window listeners for the life of the document. -->
<main class="project-page" data-sveltekit-reload>
  <section class="showcase project-hero" aria-labelledby="project-title">
    <div class="work-inner">
      <header>
        <a class="brand" href="/" aria-label="{site.name}, home">
          <img src="/monogram.svg" width="60" height="32" alt="" />
        </a>
        <div class="header-actions">
          <ThemeToggle />
          <a class="pill contact" href="/#contact">Get in touch <Icon name="external" /></a>
        </div>
      </header>
      <div class="showcase-body">
        <div class="project-info">
          <a class="back" href="/#work"><Icon name="arrow" />Selected work</a>
          <h1 id="project-title">{project.name}</h1>
          <p>{project.caption}</p>
        </div>
        <div class="project-art">
          <span class="device-layer" aria-hidden="true">
            <Device computer={project.src} phones={project.src} showPhones={project.phones ?? false} />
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
        <figure class="shot" class:cutout={project.phones}>
          <img src={project.src} width={project.width} height={project.height} alt={project.alt} />
        </figure>
      </div>
    </div>
  </section>

  <section class="closing chapter next" aria-labelledby="next-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="next-title">Next project</SectionTitle>
        <a class="back" href="/#work"><Icon name="arrow" />Selected work</a>
      </div>
      <div class="next-body">
        <a class="next-link" href={projectPath(next.id)}>{next.name}<span class="round"><Icon name="arrow" /></span></a>
        <p>{next.caption}</p>
      </div>
      <footer>
        <small>© {new Date().getFullYear()} {site.name}</small>
        <a class="email-link" href="mailto:{site.email}">{site.email}</a>
        <div class="networks">
          {#each site.socials as { label, url } (url)}
            <a href={url} target="_blank" rel="noopener noreferrer">{label} <Icon name="external" /></a>
          {/each}
        </div>
      </footer>
    </div>
  </section>
</main>
