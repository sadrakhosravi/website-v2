<script lang="ts">
  import { archive } from '#lib/content/projects.ts'
  import { dialogs } from '#lib/state/dialogs.svelte.ts'
  import Icon from '../ui/Icon.svelte'

  let dialog: HTMLDialogElement
  let index: HTMLElement

  $effect(() => {
    if (!dialogs.archive) {
      dialog.close()
      return
    }
    dialog.showModal()
    index.scrollTop = 0
  })
</script>

<!-- The header and list fill the dialog, so a click on the dialog itself is on its backdrop. -->
<dialog class="archive-modal" aria-labelledby="archive-title" bind:this={dialog}
  onclick={event => { if (event.target === dialog) dialog.close() }} onclose={() => (dialogs.archive = false)}>
  <div class="archive-head">
    <h2 id="archive-title"><Icon name="asterisk" />All projects</h2>
    <!-- svelte-ignore a11y_autofocus -->
    <button class="round" aria-label="Close project index" autofocus onclick={() => dialog.close()}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <path d="m5 5 14 14M5 19 19 5" />
      </svg>
    </button>
  </div>
  <div class="archive-index" bind:this={index}>
    {#each archive as { title, projects } (title)}
      <section>
        <h3>{title}</h3>
        <ul>
          {#each projects as { name, summary, url } (name)}
            {@const external = url.startsWith('http')}
            <li>
              <!-- Project pages open with a full page load: the particle engine keeps its window listeners for the life of the document. -->
              <a href={url} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}
                data-sveltekit-reload={external ? undefined : ''}>
                <span>{name} <small>{summary}</small></span>
                <Icon name={external ? 'external' : 'arrow'} />
              </a>
            </li>
          {/each}
        </ul>
      </section>
    {/each}
  </div>
</dialog>
