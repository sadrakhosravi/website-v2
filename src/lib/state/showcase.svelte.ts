import { dialogs } from './dialogs.svelte.ts'

/** Indexes into `projects`: the one Work shows and the one in the project viewer. */
export const showcase = $state({
  selected: 0,
  viewing: undefined as number | undefined,
})

export function viewProject(index: number): void {
  showcase.viewing = index
  dialogs.viewer = true
}
