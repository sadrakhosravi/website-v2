<script lang="ts">
  import { preferences, toggleTheme } from '#lib/state/preferences.svelte.ts'

  const dark = $derived(preferences.theme === 'dark')
</script>

<button class="theme-toggle" type="button" aria-label="Dark mode" aria-pressed={dark}
  title={preferences.theme && (dark ? 'Switch to light mode' : 'Switch to dark mode')}
  onclick={event => toggleTheme(event.currentTarget)}>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g class="moon">
      <path d="M20.8 14.4A9.1 9.1 0 0 1 9.6 3.2 9 9 0 1 0 20.8 14.4Z"/>
      <path d="M17 3v6m-3-3h6" />
    </g>
    <g class="sun">
      <circle cx="12" cy="12" r="4.2"/>
      <path d="M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/>
    </g>
  </svg>
</button>
