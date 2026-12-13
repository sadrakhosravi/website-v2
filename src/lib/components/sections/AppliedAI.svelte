<script lang="ts">
  import Icon from '../ui/Icon.svelte'
  import SectionTitle from '../ui/SectionTitle.svelte'
</script>

<section class="applied-ai chapter" id="ai" tabindex="-1" aria-labelledby="ai-title">
  <div class="chapter-inner">
    <div class="chapter-heading">
      <SectionTitle id="ai-title">Applied AI</SectionTitle>
      <a class="all-work" href="#factory">Software factory <Icon name="arrow" /></a>
    </div>
    <div class="ai-body">
      <div class="cortex" aria-hidden="true"></div>
      <div class="ai-topics">
        <article>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="m7 8 6 6m6 0 6-6M7 24l6-6m6 0 6 6"/>
            <circle cx="16" cy="16" r="4.2"/>
            <circle cx="5.5" cy="6" r="3"/><circle cx="26.5" cy="6" r="3"/>
            <circle cx="5.5" cy="26" r="3"/><circle cx="26.5" cy="26" r="3"/>
          </svg>
          <h3>AI development</h3>
          <p>I connect models to your data and tools, then test them on real tasks like finding answers in scanned reports.</p>
        </article>
        <article>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <rect x="3" y="3" width="10" height="10" rx="2"/><rect x="3" y="19" width="10" height="10" rx="2"/>
            <rect x="19" y="19" width="10" height="10" rx="2"/><path d="m24 1 6.5 6.5L24 14l-6.5-6.5z"/>
          </svg>
          <h3>AI-native apps</h3>
          <p>I design apps where people can turn a brief into a draft, check its sources and edit it in place.</p>
        </article>
        <article>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="m16 2 14 7-14 7L2 9zM2 16l14 7 14-7M2 23l14 7 14-7"/>
          </svg>
          <h3>Software factories</h3>
          <p>I set up coding agents to turn tickets into pull requests, run tests and hand the changes to engineers for review.</p>
        </article>
        <article>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M16 2c4 3 8 4.5 12 5v8q0 9-12 15Q4 24 4 15V7c4-.5 8-2 12-5Zm-5.5 13.5 4 4 7.5-8"/>
          </svg>
          <h3>Enterprise AI guidelines</h3>
          <p>I help teams write clear rules for which AI tools they can use, what data they can share and who signs off.</p>
        </article>
      </div>
    </div>
  </div>
</section>
