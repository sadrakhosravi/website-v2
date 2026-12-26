<script lang="ts">
  import { onMount } from 'svelte'
  import { mountSculpture, workerUrl, type Sculpture } from '#lib/sculpture/index.ts'
  import { factory } from '#lib/state/factory.svelte.ts'
  import { preferences, watchMotion } from '#lib/state/preferences.svelte.ts'

  let canvas: HTMLCanvasElement
  let sculpture = $state.raw<Sculpture>()

  onMount(() => {
    let stop = watchMotion(true)
    const onStill = () => {
      stop()
      stop = watchMotion(false)
    }
    mountSculpture(canvas, { factoryIndex: () => factory.stage, onStill }).then(started => { sculpture = started })
    return () => stop()
  })
  // These run again once the engine starts, so its first frame already has the motion setting.
  $effect(() => sculpture?.setMotion(preferences.motion))
  $effect(() => {
    if (preferences.theme) sculpture?.setDarkMode(preferences.theme === 'dark')
  })
  $effect(() => {
    void factory.stage
    sculpture?.invalidate()
  })
</script>

<svelte:head>
  <!-- The worker starts only after hydration, so fetch it alongside the page scripts instead. -->
  <link rel="modulepreload" href={workerUrl} />
</svelte:head>

<canvas id="sculpture" aria-hidden="true" bind:this={canvas}></canvas>
