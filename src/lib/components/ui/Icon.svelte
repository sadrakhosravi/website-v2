<script lang="ts">
  // A symbol from the sprite in Symbols.svelte. Named props, not a spread, keep Svelte's spread-attributes code out of the bundle.
  let { name, class: className, viewBox }: { name: 'asterisk' | 'arrow' | 'external', class?: string, viewBox?: string } = $props()
</script>

<svg class={className} {viewBox} aria-hidden="true"><use href="#{name}" /></svg>
