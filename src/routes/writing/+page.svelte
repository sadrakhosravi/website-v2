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
  const { intro, posts } = $derived(data)
  const path = '/writing/'
  const [project] = projects
</script>

<Head title="Writing: notes on what I’m building and learning — {site.name}" description="Writing by {site.name}, a software engineer in Vancouver. {intro}" {path} type="website" index={posts.length > 0} trail={[{ name: 'Writing', path }]} schema={[{
  '@type': 'Blog',
  '@id': `${site.origin}${path}#blog`,
  url: site.origin + path,
  name: `Writing — ${site.name}`,
  description: intro,
  author: { '@id': site.personId },
}]} />
<svelte:head>
  <link rel="alternate" type="application/rss+xml" title="Writing — {site.name}" href="/writing/rss.xml" />
</svelte:head>

<!-- Every link here is a full page load: the home page's particle engine keeps its window listeners for the life of the document. -->
<main class="project-page writing-page" data-sveltekit-reload>
  <section class="showcase project-hero" aria-labelledby="writing-title">
    <div class="work-inner">
      <PageHeader />
      <div class="project-info">
        <a class="back" href="/"><Icon name="arrow" />Home</a>
        <h1 id="writing-title">Writing</h1>
        <p>{intro}</p>
      </div>
    </div>
  </section>

  <section class="chapter posts" aria-labelledby="posts-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="posts-title">Posts</SectionTitle>
        <a class="all-work" href="/writing/rss.xml">RSS feed <Icon name="external" /></a>
      </div>
      {#if posts.length}
        <ol class="post-list">
          {#each posts as post (post.path)}
            <li>
              <time datetime={post.date}>{post.dateLabel}</time>
              <h3><a href={post.path}>{post.title}</a></h3>
              <p>{post.description}</p>
            </li>
          {/each}
        </ol>
      {:else}
        <div class="empty">
          <p class="summary">No posts yet.</p>
          <div class="actions">
            <a class="pill work" href="/work/">View work <Icon name="arrow" /></a>
            <a class="pill contact" href="/#contact">Get in touch <Icon name="external" /></a>
          </div>
        </div>
      {/if}
    </div>
  </section>

  <section class="closing chapter next" aria-labelledby="next-title">
    <div class="chapter-inner">
      <div class="chapter-heading">
        <SectionTitle id="next-title">Selected work</SectionTitle>
      </div>
      <div class="next-body">
        <a class="next-link" href={projectPath(project.id)}>{project.name}<span class="round"><Icon name="arrow" /></span></a>
        <p>{project.caption}</p>
      </div>
      <PageFooter />
    </div>
  </section>
</main>
