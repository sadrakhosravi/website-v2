<script lang="ts">
  import { preferences, toggleMotion } from '#lib/state/preferences.svelte.ts'
</script>

<button class="motion" aria-pressed={preferences.motion} aria-label="Motion" hidden={!preferences.motionAvailable} onclick={toggleMotion}>
  <span class="waves" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
  <span>{preferences.motion ? 'Motion on' : 'Motion off'}</span>
</button>
