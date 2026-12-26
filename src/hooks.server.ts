import type { Handle } from '@sveltejs/kit/hooks'

// Fonts too, which SvelteKit links ahead of the scripts: the headline is the largest paint, and it waits for Geist.
export const handle: Handle = ({ event, resolve }) => resolve(event, { preload: () => true })
