<script lang="ts">
  import Icon from '../ui/Icon.svelte'
  import SectionTitle from '../ui/SectionTitle.svelte'
</script>

<section class="impact chapter" id="impact" tabindex="-1" aria-labelledby="impact-title">
  <div class="chapter-inner">
    <div class="chapter-heading">
      <SectionTitle id="impact-title">Engineering impact</SectionTitle>
      <a class="all-work" href="#about">About me <Icon name="arrow" /></a>
    </div>
    <div class="metrics">
      <article>
        <div class="metric-value" aria-hidden="true">5M+</div>
        <div class="metric-copy">
          <h3><span class="sr-only">Over five million{' '}</span>Documents indexed</h3>
          <p>At Rio Tinto, I used OCR to make scanned reports searchable alongside digital files.</p>
        </div>
      </article>
      <article>
        <div class="metric-value" aria-hidden="true">&lt;1s</div>
        <div class="metric-copy">
          <h3>Search time<span class="sr-only">{' '}under one second</span></h3>
          <p>My search engine returned results across the full Rio Tinto collection in under a second.</p>
        </div>
      </article>
      <article>
        <div class="metric-value" aria-hidden="true">3</div>
        <div class="metric-copy">
          <h3><span class="sr-only">Three{' '}</span>Platforms launched</h3>
          <p>I led the team that shipped Tempbid on the web, iOS and Android in less than a year.</p>
        </div>
      </article>
    </div>
  </div>
</section>
