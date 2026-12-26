<script module lang="ts">
  import { srcset, type Project } from '#lib/content/projects.ts'

  /** How wide the screenshot shows, for the browser to pick a file by. */
  export const deviceSizes = (phones = false) =>
    phones ? '(max-aspect-ratio: 9/10) 66vw, 45vw' : '(max-aspect-ratio: 9/10) 62vw, 35vw'
</script>

<script lang="ts">
  // The laptop or phones that show a project's screenshot, sized by the nearest .device-layer.
  let { computer, phones, showPhones, fetchpriority }: {
    computer?: Project
    phones?: Project
    showPhones: boolean
    fetchpriority?: 'high'
  } = $props()
</script>

<span class="product">
  <span class="computer" hidden={showPhones}>
    <span class="display">
      {#if computer}
        <img sizes={deviceSizes()} srcset={srcset(computer)} src={computer.src} width={computer.width} height={computer.height} alt="" {fetchpriority} />
      {/if}
    </span>
    <span class="base"></span>
  </span>
  {#if phones}
    <img class="phones" sizes={deviceSizes(true)} srcset={srcset(phones)} src={phones.src} alt="" hidden={!showPhones} {fetchpriority} />
  {/if}
</span>
