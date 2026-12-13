<section class="factory chapter" id="factory" tabindex="-1" aria-labelledby="factory-title">
  <div class="chapter-inner">
    <div class="chapter-heading">
      <h2 id="factory-title"><svg class="spark" viewBox="0 0 64 64" aria-hidden="true"><use href="#asterisk" /></svg>AI software factory</h2>
      <button class="factory-play" type="button">
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path class="play" d="M5 2.8 17 10 5 17.2Z"/>
          <path class="pause" d="M4 3h4v14H4zM12 3h4v14h-4z"/>
        </svg>
        <span>Play all</span>
      </button>
    </div>
    <div class="factory-steps" role="tablist" aria-label="Software factory stages">
      <button role="tab" id="step-idea" aria-controls="factory-idea" aria-selected="true">Idea</button>
      <button role="tab" id="step-architecture" aria-controls="factory-architecture" aria-selected="false" tabindex="-1">Architecture</button>
      <button role="tab" id="step-agents" aria-controls="factory-agents" aria-selected="false" tabindex="-1">AI agents</button>
      <button role="tab" id="step-code" aria-controls="factory-code" aria-selected="false" tabindex="-1">Code</button>
      <button role="tab" id="step-testing" aria-controls="factory-testing" aria-selected="false" tabindex="-1">Testing</button>
      <button role="tab" id="step-deployment" aria-controls="factory-deployment" aria-selected="false" tabindex="-1">Deployment</button>
    </div>
    <div class="factory-body">
      <!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role the panels stay <article> because engineering.css styles .factory-copy article -->
      <div class="factory-copy">
        <div class="factory-position" aria-hidden="true"><span>01 / 06</span><b>Idea</b></div>
        <article role="tabpanel" id="factory-idea" aria-labelledby="step-idea" tabindex="0">
          <h3>Find the source.</h3>
          <p>Imagine searching years of scanned reports. I’d build a tool that takes you from each answer to the page that proves it.</p>
        </article>
        <article role="tabpanel" id="factory-architecture" aria-labelledby="step-architecture" tabindex="0" hidden>
          <h3>Map the path.</h3>
          <p>I’d run text recognition once per scan and store each passage with its page number. A search can then jump straight to the source.</p>
        </article>
        <article role="tabpanel" id="factory-agents" aria-labelledby="step-agents" tabindex="0" hidden>
          <h3>Split the work.</h3>
          <p>One coding agent extracts the text. Another builds the reader. I give both the same sample report and a shared data format.</p>
        </article>
        <article role="tabpanel" id="factory-code" aria-labelledby="step-code" tabindex="0" hidden>
          <h3>Wire it up.</h3>
          <p>I review the agents’ code and connect search to the reader. Clicking a citation opens the scan and highlights the passage.</p>
        </article>
        <article role="tabpanel" id="factory-testing" aria-labelledby="step-testing" tabindex="0" hidden>
          <h3>Try to break it.</h3>
          <p>I test blurry scans, missing pages and questions the reports can’t answer. When the evidence runs out, the app should say so.</p>
        </article>
        <article role="tabpanel" id="factory-deployment" aria-labelledby="step-deployment" tabindex="0" hidden>
          <h3>Roll it out.</h3>
          <p>I’d start with one team, track search times and investigate every citation they flag before expanding the rollout.</p>
        </article>
      </div>
      <div class="factory-art" aria-hidden="true"></div>
    </div>
  </div>
</section>
