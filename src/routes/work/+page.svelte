<script lang="ts">
  import '#lib/styles/project.css'
  import '#lib/styles/work-index.css'
  import * as site from '#lib/content/site.ts'
  import { archive, projectPath, projects, srcset, type Project } from '#lib/content/projects.ts'
  import Head from '#lib/components/layout/Head.svelte'
  import PageFooter from '#lib/components/layout/PageFooter.svelte'
  import PageHeader from '#lib/components/layout/PageHeader.svelte'
  import Icon from '#lib/components/ui/Icon.svelte'
  import SectionTitle from '#lib/components/ui/SectionTitle.svelte'

  const path = '/work/'
  const title = `Work: software and websites I’ve built — ${site.name}`
  const description = 'The software and websites I’ve built: SpectrumX, VitaPulse, SpiralFlow, Tempbid, document search and minim, with my role and the stack for each.'

  // An archive row on a project's page under another name (Spectrum Simulator) is noted on that project; the rest repeat its entry.
  const related = ({ id, name }: Project) =>
    archive.flatMap(group => group.projects).filter(item => item.url === projectPath(id) && !item.name.startsWith(name))
  // Root-relative rows are the project pages above, so only the external links are left to list.
  const groups = archive
    .map(({ title, projects }) => ({ title, items: projects.filter(({ url }) => url.startsWith('http')) }))
    .filter(({ items }) => items.length)
</script>

<Head {title} {description} {path} type="website" trail={[{ name: 'Work', path }]}
  image={site.card('work', `Work: software and websites I’ve built, by ${site.name}, beside screenshots of four projects`)} schema={[{
  '@type': 'CollectionPage',
  '@id': `${site.origin}${path}#collection`,
  url: site.origin + path,
  name: title,
  description,
  isPartOf: { '@id': `${site.url}#website` },
  author: { '@id': site.personId },
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: projects.map(({ id, name }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: { '@type': 'CreativeWork', '@id': `${site.origin}${projectPath(id)}#project`, name, url: site.origin + projectPath(id) },
    })),
  },
}]} />

<!-- Every link here is a full page load: the home page's particle engine keeps its window listeners for the life of the document. -->
<main class="project-page work-index" data-sveltekit-reload>
  <section class="showcase project-hero" aria-labelledby="work-title">
    <div class="work-inner">
      <PageHeader />
      <div class="project-info">
        <a class="back" href="/"><Icon name="arrow" />Home</a>
        <h1 id="work-title">Work</h1>
        <p>Apps I’ve built for desktops, the web, phones and smartwatches, and the websites I’ve made.</p>
      </div>
    </div>
  </section>

  <section class="chapter" aria-labelledby="selected-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="selected-title">Selected work</SectionTitle>
      </div>
      <ul class="work-list">
        {#each projects as project, index (project.id)}
          <li>
            <h3 data-morph="title-{project.id}"><a href={projectPath(project.id)}>{project.name}</a></h3>
            <figure class="shot" class:cutout={project.phones}>
              <!-- The one-column layout below 900px (work-index.css) fills the page. -->
              <img sizes="(max-width: 900px) 90vw, (max-aspect-ratio: 9/10) 90vw, 44vw" srcset={srcset(project)} src={project.src}
                width={project.width} height={project.height} alt={project.alt}
                loading={index ? 'lazy' : 'eager'} fetchpriority={index ? undefined : 'high'} decoding="async" />
            </figure>
            <p>
              {project.caption}
              {#each related(project) as { name, summary } (name)}<small>Also: {name}, {summary}</small>{/each}
            </p>
            <dl class="facts">
              <div><dt>Role</dt><dd>{project.role}</dd></div>
              {#if project.year}<div><dt>Year</dt><dd>{project.year}</dd></div>{/if}
              <div><dt>Platform</dt><dd>{project.platform}</dd></div>
              <div><dt>Built with</dt><dd>{project.stack.join(', ')}</dd></div>
            </dl>
          </li>
        {/each}
      </ul>
    </div>
  </section>

  {#each groups as { title, items } (title)}
    {@const id = `${title.toLowerCase()}-title`}
    <section class="chapter" aria-labelledby={id}>
      <div class="chapter-inner">
        <div class="chapter-heading">
          <SectionTitle {id}>{title}</SectionTitle>
        </div>
        <ul class="archive-index">
          {#each items as { name, summary, url } (name)}
            <li>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <span>{name} <small>{summary}</small></span>
                <Icon name="external" />
              </a>
            </li>
          {/each}
        </ul>
      </div>
    </section>
  {/each}

  <section class="closing chapter next" aria-labelledby="contact-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="contact-title">Contact</SectionTitle>
        <a class="back" href="/"><Icon name="arrow" />Home</a>
      </div>
      <div class="next-body">
        <a class="next-link" href="mailto:{site.email}">Let’s talk.<span class="round"><Icon name="arrow" /></span></a>
        <p>Email me to start a project.</p>
      </div>
      <PageFooter />
    </div>
  </section>
</main>
