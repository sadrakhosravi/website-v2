<script lang="ts">
  import { onMount } from 'svelte'
  import { offscreen } from '#lib/attachments/offscreen.ts'
  import Icon from '../ui/Icon.svelte'
  import SectionTitle from '../ui/SectionTitle.svelte'

  let clock = $state.raw<Intl.DateTimeFormat>()
  // Client-only, so the prerendered clock stays blank instead of showing the build time.
  let now = $state<Date>()
  const hands = $derived.by(() => {
    if (!now || !clock) return
    const parts = Object.fromEntries(clock.formatToParts(now).map(({type,value}) => [type, value]))
    return {hour: Number(parts.hour)*30+Number(parts.minute)*.5, minute: Number(parts.minute)*6}
  })

  onMount(() => {
    let timer: ReturnType<typeof setTimeout>
    function tick() {
      now = new Date()
      timer = setTimeout(tick,60000-now.getSeconds()*1000)
    }
    // Building a time zone formatter is slow on phones, and the clock is below the fold.
    function start() {
      clock = new Intl.DateTimeFormat('en-US', {
        timeZone:'America/Vancouver',hour:'numeric',minute:'2-digit',hour12:true,
      })
      tick()
    }
    const idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(start) : undefined
    if (idle === undefined) timer = setTimeout(start)
    return () => {
      if (idle !== undefined) cancelIdleCallback(idle)
      clearTimeout(timer)
    }
  })
</script>

<section class="about chapter" id="about" tabindex="-1" aria-labelledby="about-title">
  <div class="chapter-inner">
    <div class="chapter-heading">
      <SectionTitle id="about-title">About me</SectionTitle>
      <div class="local-time">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="15" fill="currentColor"/>
          <g stroke-width="2.1" stroke-linecap="round">
            <path d="M16 16V9" style:transform={hands && `rotate(${hands.hour}deg)`}/>
            <path d="M16 16V5" style:transform={hands && `rotate(${hands.minute}deg)`}/>
          </g>
        </svg>
        <span>Vancouver, BC</span><time datetime={now?.toISOString()}>{now && clock?.format(now)}</time>
      </div>
    </div>
    <div class="about-body">
      <div class="atlas" aria-hidden="true">
        <div class="earth">
          <span class="beacon" {@attach offscreen}></span>
        </div>
      </div>
      <div class="bio">
        <p class="statement">My code runs on smartwatches and server clusters.</p>
        <p>I studied computer science at UBC and built software for its Implantable Biosensing Lab. I also co-founded VitaPulse, where we use machine learning to detect signs of cardiac arrest on a smartwatch.</p>
        <a class="pill journey-link" href="#experience">My experience <Icon name="arrow" /></a>
      </div>
    </div>
  </div>
</section>
