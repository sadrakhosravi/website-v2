<script lang="ts">
  import '#lib/styles/style.css'
  import '#lib/styles/work.css'
  import '#lib/styles/chapters.css'
  import '#lib/styles/archive.css'
  import '#lib/styles/closing.css'
  import '#lib/styles/engineering.css'
  import { onMount, type Snippet } from 'svelte'
  import Symbols from '#lib/components/layout/Symbols.svelte'
  import { watchTheme } from '#lib/state/preferences.svelte.ts'

  let { children }: { children: Snippet } = $props()

  onMount(watchTheme)
</script>

<Symbols />
{@render children()}
