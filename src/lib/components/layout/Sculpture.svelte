<script lang="ts">
  import { onMount } from 'svelte'
  import { mountSculpture, type Sculpture } from '#lib/sculpture/index.ts'
  import { factory } from '#lib/state/factory.svelte.ts'
  import { preferences, watchMotion } from '#lib/state/preferences.svelte.ts'

  let canvas: HTMLCanvasElement
  let sculpture = $state.raw<Sculpture>()

  onMount(() => {
    sculpture = mountSculpture(canvas, { factoryIndex: () => factory.stage })
    return watchMotion(sculpture.animated)
  })
  // These run right after mount too, so the first frame already has the motion setting.
  $effect(() => sculpture?.setMotion(preferences.motion))
  $effect(() => {
    if (preferences.theme) sculpture?.setDarkMode(preferences.theme === 'dark')
  })
  $effect(() => {
    void factory.stage
    sculpture?.invalidate()
  })
</script>

<canvas id="sculpture" aria-hidden="true" bind:this={canvas}></canvas>
