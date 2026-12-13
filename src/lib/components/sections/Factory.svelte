<script lang="ts">
  import { onMount } from 'svelte'
  import { offscreen } from '#lib/attachments/offscreen.ts'
  import { factory } from '#lib/state/factory.svelte.ts'
  import { preferences } from '#lib/state/preferences.svelte.ts'
  import SectionTitle from '../ui/SectionTitle.svelte'

  const stages = [
    { id: 'idea', label: 'Idea', title: 'Find the source.',
      text: 'Imagine searching years of scanned reports. I’d build a tool that takes you from each answer to the page that proves it.' },
    { id: 'architecture', label: 'Architecture', title: 'Map the path.',
      text: 'I’d run text recognition once per scan and store each passage with its page number. A search can then jump straight to the source.' },
    { id: 'agents', label: 'AI agents', title: 'Split the work.',
      text: 'One coding agent extracts the text. Another builds the reader. I give both the same sample report and a shared data format.' },
    { id: 'code', label: 'Code', title: 'Wire it up.',
      text: 'I review the agents’ code and connect search to the reader. Clicking a citation opens the scan and highlights the passage.' },
    { id: 'testing', label: 'Testing', title: 'Try to break it.',
      text: 'I test blurry scans, missing pages and questions the reports can’t answer. When the evidence runs out, the app should say so.' },
    { id: 'deployment', label: 'Deployment', title: 'Roll it out.',
      text: 'I’d start with one team, track search times and investigate every citation they flag before expanding the rollout.' },
  ]
  const count = String(stages.length).padStart(2,'0')
  let section: HTMLElement
  const tabs: HTMLButtonElement[] = []
  let timer: ReturnType<typeof setInterval> | undefined
  let playing = $state(false)

  function pause() {
    clearInterval(timer)
    timer = undefined
    playing = false
  }

  function play() {
    if (timer) return pause()
    playing = true
    factory.stage = 0
    timer = setInterval(() => {
      factory.stage++
      if (factory.stage === stages.length-1) pause()
    }, 5600)
  }

  function step(event: KeyboardEvent, i: number) {
    const keys: Record<string, number> = {
      Home:0, End:stages.length-1,
      ArrowLeft:(i+stages.length-1)%stages.length, ArrowRight:(i+1)%stages.length,
    }
    if (!Object.hasOwn(keys, event.key)) return
    event.preventDefault()
    pause()
    factory.stage = keys[event.key]
    tabs[factory.stage].focus({preventScroll:true})
  }

  $effect(() => {
    if (!preferences.motion) pause()
  })

  onMount(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause()
    })
    observer.observe(section)
    return () => {
      observer.disconnect()
      pause()
    }
  })
</script>

<svelte:document onvisibilitychange={() => { if (document.hidden) pause() }} />

<section class="factory chapter" id="factory" tabindex="-1" aria-labelledby="factory-title" bind:this={section}>
  <div class="chapter-inner">
    <div class="chapter-heading">
      <SectionTitle id="factory-title">AI software factory</SectionTitle>
      <button class="factory-play" class:playing type="button" onclick={play}>
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path class="play" d="M5 2.8 17 10 5 17.2Z"/>
          <path class="pause" d="M4 3h4v14H4zM12 3h4v14h-4z"/>
        </svg>
        <span>{playing ? 'Pause' : 'Play all'}</span>
      </button>
    </div>
    <div class="factory-steps" role="tablist" aria-label="Software factory stages" {@attach offscreen}>
      {#each stages as { id, label }, i (id)}
        <button role="tab" id="step-{id}" aria-controls="factory-{id}" aria-selected={i === factory.stage}
          tabindex={i === factory.stage ? undefined : -1} bind:this={tabs[i]}
          onclick={() => { pause(); factory.stage = i }} onkeydown={event => step(event, i)}>{label}</button>
      {/each}
    </div>
    <div class="factory-body">
      <div class="factory-copy">
        <div class="factory-position" aria-hidden="true"><span>{String(factory.stage+1).padStart(2,'0')} / {count}</span><b>{stages[factory.stage].label}</b></div>
        {#each stages as { id, title, text }, i (id)}
          <!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role the panels stay <article> because engineering.css styles .factory-copy article -->
          <article role="tabpanel" id="factory-{id}" aria-labelledby="step-{id}" tabindex="0" hidden={i !== factory.stage}>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        {/each}
      </div>
      <div class="factory-art" aria-hidden="true"></div>
    </div>
  </div>
</section>
