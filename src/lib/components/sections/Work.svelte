<script module lang="ts">
  import { projects } from '#lib/content/projects.ts'

  function preload() {
    for (const project of projects) {
      const image = new Image()
      image.src = project.src
    }
  }

  // Fetch the other screenshots only once the page itself has finished loading.
  function preloadWhenIdle() {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(preload)
    else setTimeout(preload)
  }

  // The old and new devices share a moving, curved edge during a project change.
  function waveCut(incoming: boolean) {
    const frames: Keyframe[] = []
    for (let frame = 0; frame <= 24; frame++) {
      const edge: string[] = []
      const t = frame / 24
      const anchor = incoming ? -30 : 130
      for (let i = 0; i <= 32; i++) {
        const x = i / 32 * 1.6 - .3
        const y = -28 + 156*t + 13*Math.sin(x*5 + t*7) + 6*Math.cos(x*8 - t*5)
        edge.push(x*100+'% '+y+'%')
      }
      frames.push({ clipPath: 'polygon(-30% '+anchor+'%,130% '+anchor+'%,'+edge.reverse().join(',')+')' })
    }
    return frames
  }
  const reveal = waveCut(true)
  const cover = waveCut(false)
  const timing = {duration: 830, easing:'cubic-bezier(.37,.08,.14,1)'}
</script>

<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import { dialogs } from '#lib/state/dialogs.svelte.ts'
  import { preferences } from '#lib/state/preferences.svelte.ts'
  import { showcase, viewProject } from '#lib/state/showcase.svelte.ts'
  import Icon from '../ui/Icon.svelte'
  import SectionTitle from '../ui/SectionTitle.svelte'

  const icons: Record<string, Snippet> = { spectrumx, vitapulse, spiralflow, tempbid }
  const project = $derived(projects[showcase.selected])
  // The hidden device keeps its last screenshot, as it did before the project changed.
  let computerSrc = $state(projects[0].src)
  let phonesSrc = $state<string>()
  let art: HTMLButtonElement
  let layer: HTMLElement
  let info: HTMLElement
  let list: HTMLElement
  const items: HTMLButtonElement[] = []
  let shown = showcase.selected
  let touch: number | undefined

  onMount(() => {
    if (document.readyState === 'complete') preloadWhenIdle()
    else window.addEventListener('load', preloadWhenIdle, {once:true})
  })

  // Runs before the DOM switches project, so the clone still shows the previous one.
  $effect.pre(() => {
    const index = showcase.selected
    if (index === shown) return
    shown = index
    art.querySelector('.outgoing')?.remove()
    for (const animation of layer.getAnimations()) animation.cancel()
    if (preferences.motion && !dialogs.viewer) {
      const previous = layer.cloneNode(true) as HTMLElement
      previous.classList.add('outgoing')
      art.append(previous)
      previous.animate(cover, timing).onfinish = () => previous.remove()
      layer.animate(reveal, timing)
      info.animate([
        {opacity:0, transform:'translateY(18px)', filter:'blur(9px)'},
        {opacity:1, transform:'none', filter:'blur(0)'}
      ], {duration:560, easing:'cubic-bezier(.16,.7,.25,1)'})
    }
    list.style.setProperty('--active', index*100 + '%')
    const {phones, src} = projects[index]
    if (phones) phonesSrc = src
    else computerSrc = src
  })

  function adjacent(direction: number) {
    return (showcase.selected + direction + projects.length) % projects.length
  }

  function step(event: KeyboardEvent) {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return
    event.preventDefault()
    showcase.selected = adjacent(event.key === 'ArrowLeft' ? -1 : 1)
    items[showcase.selected].focus({preventScroll:true})
  }

  function swipe(event: PointerEvent) {
    // Without a touch start the distance is NaN, which is not a swipe.
    const dx = event.clientX - (touch ?? NaN)
    touch = undefined
    if (Math.abs(dx) < 42 || !Number.isFinite(dx)) return
    showcase.selected = adjacent(dx > 0 ? -1 : 1)
    // A completed swipe can still synthesize a click.
    const preventClick = (e: Event) => e.stopImmediatePropagation()
    art.addEventListener('click', preventClick, {capture:true, once:true})
    setTimeout(() => art.removeEventListener('click', preventClick, true), 300)
  }

  function turn(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !preferences.motion) return
    const rect = art.getBoundingClientRect()
    const x = (event.clientX - rect.left)/rect.width - .5
    const y = (event.clientY - rect.top)/rect.height - .5
    art.style.setProperty('--turn', x*13 + 'deg')
    art.style.setProperty('--lift', -y*8 + 'deg')
  }

  function settle() {
    art.style.removeProperty('--turn')
    art.style.removeProperty('--lift')
  }
</script>

{#snippet spectrumx()}
  <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true">
    <path d="M3 16v5m6-12v18m6-24v30m6-20v12m6-18v21m6-13v6"/>
  </svg>
{/snippet}
{#snippet vitapulse()}
  <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.7" aria-hidden="true">
    <path d="M4 16C.2 6.7 11.5.6 18 9.2 24.5.6 35.8 6.7 32 16M7.7 23.2 18 32l10.2-8.8"/>
    <path d="M2 19.5h9l4.1-5.8 4.6 10L23 18l2.1 1.5H34"/>
  </svg>
{/snippet}
{#snippet spiralflow()}
  <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true">
    <ellipse cx="18" cy="18" rx="16" ry="7" transform="rotate(-45 18 18)"/>
    <ellipse cx="18" cy="18" rx="16" ry="7" transform="rotate(15 18 18)"/>
    <ellipse cx="18" cy="18" rx="16" ry="7" transform="rotate(75 18 18)"/>
  </svg>
{/snippet}
{#snippet tempbid()}
  <svg viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">
    <path d="M4 5h30l-4 6H0zM11 14h16l-4 6H7zm0 9h10l-6 9H5z"/>
  </svg>
{/snippet}

<section class="showcase" id="work" tabindex="-1" aria-labelledby="work-title">
  <div class="work-inner">
    <div class="work-heading">
      <SectionTitle id="work-title">Selected work</SectionTitle>
      <button class="all-work" aria-haspopup="dialog" onclick={() => (dialogs.archive = true)}>All projects <Icon name="external" /></button>
    </div>
    <div class="showcase-body">
      <div class="project-info">
        <div aria-live="polite" aria-atomic="true" bind:this={info}>
          <h3>{project.name}</h3>
          <p>{project.caption}</p>
          <ul aria-label="Technologies">{#each project.stack as tech}<li>{tech}</li>{/each}</ul>
        </div>
        <button class="pill view-project" aria-haspopup="dialog" onclick={() => viewProject(showcase.selected)}>View project <Icon name="external" /></button>
      </div>
      <button class="project-art" data-project={project.id} aria-label="View {project.name} project" aria-haspopup="dialog"
        bind:this={art} onclick={() => viewProject(showcase.selected)}
        onpointerdown={event => { if (event.pointerType === 'touch') touch = event.clientX }}
        onpointercancel={() => { touch = undefined }} onpointerup={swipe} onpointermove={turn} onpointerleave={settle}>
        <span class="device-layer" aria-hidden="true" bind:this={layer}>
          <span class="product">
            <span class="computer" hidden={project.phones}>
              <span class="display">
                <img src={computerSrc} width="1919" height="1079" alt="" />
              </span>
              <span class="base"></span>
            </span>
            <img class="phones" src={phonesSrc} alt="" hidden={!project.phones} />
          </span>
        </span>
      </button>
    </div>
    <div class="project-list" role="group" aria-label="Select a project" bind:this={list}>
      {#each projects as { id, name }, index (id)}
        <button data-project={id} aria-pressed={index === showcase.selected} bind:this={items[index]}
          onclick={() => (showcase.selected = index)} onkeydown={step}>
          {@render icons[id]()}
          {name}
        </button>
      {/each}
    </div>
  </div>
</section>
