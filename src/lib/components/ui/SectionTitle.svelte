<script lang="ts">
  import type { Snippet } from 'svelte'
  import Icon from './Icon.svelte'

  let { id, children }: { id: string; children: Snippet } = $props()
</script>

<h2 {id}><Icon name="asterisk" class="spark" viewBox="0 0 64 64" />{@render children()}</h2>
