<script lang="ts">
  import ThemeToggle from './ThemeToggle.svelte'
  import MotionToggle from './MotionToggle.svelte'
</script>

<section class="closing chapter" id="contact" tabindex="-1" aria-labelledby="contact-title">
  <div class="chapter-inner">
    <div class="chapter-heading">
      <h2 id="contact-title"><svg class="spark" viewBox="0 0 64 64" aria-hidden="true"><use href="#asterisk" /></svg>Contact</h2>
      <div class="preferences"><ThemeToggle /><MotionToggle /></div>
    </div>
    <div class="invitation">
      <div class="hello">
        <p>Let’s talk.</p>
        <div class="email-row">
          <a class="email" href="mailto:hello@sadrakhosravi.com">hello@sadrakhosravi.com<svg aria-hidden="true"><use href="#external" /></svg></a>
          <button class="round copy" aria-label="Copy email address" title="Copy email address">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <g><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15.5 6V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h1"/></g>
              <path class="check" d="m3 12 6 6L21 5"/>
            </svg>
          </button>
          <span class="copy-feedback" role="status"></span>
        </div>
      </div>
      <div class="signature" aria-hidden="true"></div>
    </div>
    <footer>
      <small>© <span class="year">2026</span> Sadra Khosravi</small>
      <div class="networks">
        <a href="https://github.com/sadrakhosravi" target="_blank" rel="noopener noreferrer">GitHub <svg aria-hidden="true"><use href="#external" /></svg></a>
        <a href="https://www.linkedin.com/in/sadrakh/" target="_blank" rel="noopener noreferrer">LinkedIn <svg aria-hidden="true"><use href="#external" /></svg></a>
      </div>
      <a class="scroll-hint" href="#home">Back to top<span class="scroll-icon"><svg aria-hidden="true"><use href="#arrow" /></svg></span></a>
    </footer>
  </div>
</section>
