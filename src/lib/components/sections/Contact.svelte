<script lang="ts">
  import { onMount } from 'svelte'
  import { email, name, socials } from '#lib/content/site.ts'
  import Icon from '../ui/Icon.svelte'
  import MotionToggle from '../ui/MotionToggle.svelte'
  import SectionTitle from '../ui/SectionTitle.svelte'
  import ThemeToggle from '../ui/ThemeToggle.svelte'

  let link: HTMLAnchorElement
  let copied = $state(false)
  let feedback = $state('')
  let clearFeedback: ReturnType<typeof setTimeout> | undefined
  // Prerendered as written; the client shows its own year.
  let year = $state(2026)

  onMount(() => {
    year = new Date().getFullYear()
  })

  async function copy() {
    clearTimeout(clearFeedback)
    try {
      await navigator.clipboard.writeText(email)
      copied = true
      feedback = 'Email copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(link)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      feedback = 'Email selected. Use Copy to save it.'
    }
    clearFeedback = setTimeout(() => {
      copied = false
      feedback = ''
    }, 2400)
  }
</script>

<section class="closing chapter" id="contact" tabindex="-1" aria-labelledby="contact-title">
  <div class="chapter-inner">
    <div class="chapter-heading">
      <SectionTitle id="contact-title">Contact</SectionTitle>
      <div class="preferences"><ThemeToggle /><MotionToggle /></div>
    </div>
    <div class="invitation">
      <div class="hello">
        <p>Let’s talk.</p>
        <div class="email-row">
          <a class="email" href="mailto:{email}" bind:this={link}>{email}<Icon name="external" /></a>
          <button class="round copy" class:copied aria-label="Copy email address" title="Copy email address" onclick={copy}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <g><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15.5 6V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h1"/></g>
              <path class="check" d="m3 12 6 6L21 5"/>
            </svg>
          </button>
          <span class="copy-feedback" role="status">{feedback}</span>
        </div>
      </div>
      <div class="signature" aria-hidden="true"></div>
    </div>
    <footer>
      <small>© <span>{year}</span> {name}</small>
      <div class="networks">
        {#each socials as { label, url } (url)}
          <a href={url} target="_blank" rel="noopener noreferrer">{label} <Icon name="external" /></a>
        {/each}
      </div>
      <a class="scroll-hint" href="#home">Back to top<span class="scroll-icon"><Icon name="arrow" /></span></a>
    </footer>
  </div>
</section>
