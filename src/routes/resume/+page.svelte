<script lang="ts">
  import '#lib/styles/project.css'
  import '#lib/styles/resume.css'
  import * as site from '#lib/content/site.ts'
  import { roles } from '#lib/content/experience.ts'
  import { featured, projectPath, projects } from '#lib/content/projects.ts'
  import Head from '#lib/components/layout/Head.svelte'
  import PageFooter from '#lib/components/layout/PageFooter.svelte'
  import PageHeader from '#lib/components/layout/PageHeader.svelte'
  import Icon from '#lib/components/ui/Icon.svelte'
  import SectionTitle from '#lib/components/ui/SectionTitle.svelte'

  const path = '/resume/'
  const title = `Résumé: software engineer in Vancouver — ${site.name}`
  // Every project's stack, then the tools named in the projects' highlights and the roles.
  const skills = [...new Set([...projects.flatMap(({ stack }) => stack), 'React', 'React Native', 'Kotlin Multiplatform', 'Wear OS', 'Supabase', 'Turso', 'OCR', 'C#', 'Robot Framework', 'AI agents', 'DNS', 'Load balancing'])]
  // Printed as the link text too, so a paper copy still shows where each link goes.
  const plain = (url: string) => url.replace(/^https:\/\/(www\.)?|\/$/g, '')
</script>

<!-- Browsers name the saved PDF and the printed page header after the document title. -->
<svelte:window onbeforeprint={() => (document.title = `${site.name} résumé`)} onafterprint={() => (document.title = title)} />

<Head {title}
  description="My résumé as a software engineer in Vancouver: roles at Amazon Web Services (S3), WorkSafeBC, Rio Tinto, VitaPulse, Tempbid and the UBC Biosensing Lab, and selected projects."
  {path} schema={[{
    '@type': 'WebPage',
    '@id': `${site.origin}${path}#webpage`,
    url: site.origin + path,
    name: `Résumé — ${site.name}`,
    isPartOf: { '@id': `${site.url}#website` },
    mainEntity: { '@id': site.personId },
  }]} />

<!-- Every link here is a full page load: the home page's particle engine keeps its window listeners for the life of the document. -->
<main class="project-page resume-page" data-sveltekit-reload>
  <section class="showcase project-hero" aria-labelledby="resume-title">
    <div class="work-inner">
      <PageHeader />
      <div class="project-info">
        <h1 id="resume-title">{site.name}</h1>
        <p>{site.byline}</p>
        <button class="pill view-project save" type="button" onclick={() => window.print()}>Save as PDF <Icon name="arrow" /></button>
      </div>
      <dl class="facts">
        <div><dt>Role</dt><dd>{site.jobTitle}</dd></div>
        <div><dt>Based in</dt><dd>{site.address.locality}, {site.address.region}</dd></div>
        <div><dt>Email</dt><dd><a href="mailto:{site.email}">{site.email}</a></dd></div>
        <div>
          <dt>Links</dt>
          <dd class="links">
            <a href={site.url}>{plain(site.url)}</a>
            {#each site.socials as { url } (url)}
              <a href={url} target="_blank" rel="noopener noreferrer">{plain(url)} <Icon name="external" /></a>
            {/each}
          </dd>
        </div>
      </dl>
    </div>
  </section>

  <section class="chapter" aria-labelledby="experience-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="experience-title">Experience</SectionTitle>
      </div>
      <ol class="entries">
        {#each roles as { company, period, title, text } (company)}
          <li>
            <div class="entry-head"><h3>{company}</h3><p>{title}&nbsp;·&nbsp;{period}</p></div>
            <div class="entry-body"><p>{text}</p></div>
          </li>
        {/each}
      </ol>
    </div>
  </section>

  <section class="chapter" aria-labelledby="projects-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="projects-title">Selected projects</SectionTitle>
      </div>
      <ol class="entries">
        {#each featured as { id, name, role, year, platform, stack, caption } (id)}
          <li>
            <div class="entry-head">
              <h3><a href={projectPath(id)}>{name}<Icon name="arrow" /></a></h3>
              <p>{role}{#if year}&nbsp;·&nbsp;{year}{/if}</p>
            </div>
            <div class="entry-body">
              <p>{caption}</p>
              <p class="built">{platform} · Built with {stack.join(', ')}</p>
            </div>
          </li>
        {/each}
      </ol>
    </div>
  </section>

  <section class="chapter" aria-labelledby="education-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="education-title">Education</SectionTitle>
      </div>
      <ul class="entries">
        <li>
          <div class="entry-head"><h3>{site.alumniOf}</h3></div>
          <div class="entry-body"><p>I studied computer science at UBC and built software for its Implantable Biosensing Lab.</p></div>
        </li>
      </ul>
    </div>
  </section>

  <section class="chapter" aria-labelledby="skills-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="skills-title">Skills</SectionTitle>
      </div>
      <ul class="entries">
        <li><div class="entry-body"><p>{skills.join(', ')}</p></div></li>
      </ul>
    </div>
  </section>

  <section class="closing chapter next" aria-labelledby="contact-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="contact-title">Contact</SectionTitle>
        <a class="back" href="/work/"><Icon name="arrow" />All work</a>
      </div>
      <div class="next-body">
        <a class="next-link" href="mailto:{site.email}">Let’s talk.<span class="round"><Icon name="external" /></span></a>
        <p>Email me about a role or a project.</p>
      </div>
      <PageFooter />
    </div>
  </section>
</main>
