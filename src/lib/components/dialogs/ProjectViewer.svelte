<script lang="ts">
  import { featured, srcset } from '#lib/content/projects.ts'
  import { dialogs } from '#lib/state/dialogs.svelte.ts'
  import { showcase } from '#lib/state/showcase.svelte.ts'
  import Icon from '../ui/Icon.svelte'

  let viewer: HTMLDialogElement
  const project = $derived(showcase.viewing === undefined ? undefined : featured[showcase.viewing])

  $effect(() => {
    if (dialogs.viewer) viewer.showModal()
    else viewer.close()
  })

  function next() {
    const index = ((showcase.viewing ?? 0) + 1) % featured.length
    showcase.selected = index
    showcase.viewing = index
  }

  function closeOutside(event: MouseEvent) {
    if (event.target !== viewer) return
    const rect = viewer.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) viewer.close()
  }
</script>

<dialog class="viewer" aria-labelledby="viewer-title" bind:this={viewer} onclick={closeOutside} onclose={() => (dialogs.viewer = false)}>
  <div class="viewer-bar">
    {#if project}<h3 id="viewer-title">{project.name}</h3>{/if}
    <!-- svelte-ignore a11y_autofocus -->
    <button class="round" aria-label="Close project" autofocus onclick={() => viewer.close()}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <path d="m5 5 14 14M5 19 19 5"/>
      </svg>
    </button>
  </div>
  <div class="screenshot">
    <img sizes="min(1160px, 91vw)" srcset={project && srcset(project)} src={project?.src}
      width={project?.width} height={project?.height} alt={project?.alt ?? ''} />
  </div>
  <div class="viewer-footer">
    <p>{project?.detail}</p>
    <button class="next-project" onclick={next}>Next project <Icon name="arrow" /></button>
  </div>
</dialog>
