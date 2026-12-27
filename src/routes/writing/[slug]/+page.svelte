<script lang="ts">
  import '#lib/styles/project.css'
  import '#lib/styles/writing.css'
  import * as site from '#lib/content/site.ts'
  import { projectPath, projects } from '#lib/content/projects.ts'
  import Head from '#lib/components/layout/Head.svelte'
  import PageFooter from '#lib/components/layout/PageFooter.svelte'
  import PageHeader from '#lib/components/layout/PageHeader.svelte'
  import Icon from '#lib/components/ui/Icon.svelte'
  import SectionTitle from '#lib/components/ui/SectionTitle.svelte'
  import type { PageProps } from './$types'

  let { data }: PageProps = $props()
  // With no other post to read next, the closing shows a project instead.
  const { post, next } = $derived(data)
  const { path } = $derived(post)
  const [project] = projects
</script>

<Head title="{post.title} — {site.name}" description={post.description} {path} type="article" trail={[{ name: 'Writing', path: '/writing/' }, { name: post.title, path }]} schema={[{
  '@type': 'BlogPosting',
  '@id': `${site.origin}${path}#post`,
  headline: post.title,
  description: post.description,
  datePublished: post.date,
  url: site.origin + path,
  author: { '@id': site.personId },
}]} />
<svelte:head>
  <link rel="alternate" type="application/rss+xml" title="Writing — {site.name}" href="/writing/rss.xml" />
</svelte:head>

<!-- Every link here is a full page load: the home page's particle engine keeps its window listeners for the life of the document. -->
<main class="project-page writing-page" data-sveltekit-reload>
  <section class="showcase project-hero" aria-labelledby="post-title">
    <div class="work-inner">
      <PageHeader />
      <div class="project-info">
        <a class="back" href="/writing/"><Icon name="arrow" />Writing</a>
        <h1 id="post-title">{post.title}</h1>
        <p>{post.description}</p>
      </div>
      <dl class="facts">
        <div><dt>Published</dt><dd><time datetime={post.date}>{post.dateLabel}</time></dd></div>
      </dl>
    </div>
  </section>

  <article class="chapter post-body" aria-labelledby="post-title">
    <div class="chapter-inner">
      <!-- Posts are Sadra's own Markdown files in src/posts/, so their HTML is trusted. -->
      <div class="prose">{@html post.html}</div>
    </div>
  </article>

  <section class="closing chapter next" aria-labelledby="next-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="next-title">{next ? 'Next post' : 'Selected work'}</SectionTitle>
        <a class="back" href="/writing/"><Icon name="arrow" />All writing</a>
      </div>
      <div class="next-body">
        {#if next}
          <a class="next-link" href={next.path}>{next.title}<span class="round"><Icon name="arrow" /></span></a>
          <p>{next.description}</p>
        {:else}
          <a class="next-link" href={projectPath(project.id)}>{project.name}<span class="round"><Icon name="arrow" /></span></a>
          <p>{project.caption}</p>
        {/if}
      </div>
      <PageFooter />
    </div>
  </section>
</main>
