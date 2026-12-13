<script lang="ts">
  type Project = [name: string, summary: string, url: string]

  const software: Project[] = [
    ['SpectrumX', 'Live biosensor recording', 'https://sadrakhosravi.com/portfolio/spectrumx/'],
    ['VitaPulse', 'Smartwatch cardiac monitoring', 'https://sadrakhosravi.com/portfolio/vitapulse/'],
    ['Spectrum Simulator', 'API testing for developers', 'https://sadrakhosravi.com/portfolio/spectrum-simulator/'],
    ['Tempbid Mobile App', 'Dental staffing marketplace', 'https://sadrakhosravi.com/portfolio/tempbid-mobile-app/'],
    ['SpiralFlow Web App', 'Surgical planning in 2D and 3D', 'https://sadrakhosravi.com/portfolio/spiralflow-web-app/'],
  ]

  const websites: Project[] = [
    ['Dory Cakes', 'Custom cakes and desserts', 'https://dorycakes.ca'],
    ['CookiesByJohn', 'Vancouver bakery', 'https://cookiesbyjohn.com'],
    ['EASF 2022', 'East Asia conference', 'https://easf2022.org'],
    ['Metropole Group', 'Real estate development', 'https://metropolegroup.ca/'],
  ]
</script>

{#snippet group(title: string, projects: Project[])}
  <section>
    <h3>{title}</h3>
    <ul>
      {#each projects as [name, summary, url] (url)}
        <li>
          <a href={url} target="_blank" rel="noopener noreferrer">
            <span>{name}<small>{summary}</small></span>
            <svg aria-hidden="true"><use href="#external" /></svg>
          </a>
        </li>
      {/each}
    </ul>
  </section>
{/snippet}

<dialog class="archive-modal" aria-labelledby="archive-title">
  <div class="archive-head">
    <h2 id="archive-title"><svg aria-hidden="true"><use href="#asterisk" /></svg>All projects</h2>
    <!-- svelte-ignore a11y_autofocus -->
    <button class="round" aria-label="Close project index" autofocus>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <path d="m5 5 14 14M5 19 19 5" />
      </svg>
    </button>
  </div>
  <div class="archive-index">
    {@render group('Software', software)}
    {@render group('Websites', websites)}
  </div>
</dialog>
