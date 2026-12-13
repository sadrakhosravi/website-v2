import { dialogs } from './dialogs.svelte.ts'

/** Indexes into `projects`: the one Work shows and the one in the project viewer. */
export const showcase = $state({
  selected: 0,
  viewing: undefined as number | undefined,
  // Opened from Services, 'Next project' leaves the Work selection alone.
  fromServices: false,
})

export function viewProject(index: number, fromServices = false): void {
  showcase.viewing = index
  showcase.fromServices = fromServices
  dialogs.viewer = true
}
