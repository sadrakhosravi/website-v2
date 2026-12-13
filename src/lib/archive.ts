import { required } from './dom.ts'

export function initArchive(): void {
  const archive = required<HTMLDialogElement>('dialog.archive-modal')
  required('.work-heading .all-work').addEventListener('click', () => {
    archive.showModal()
    required('.archive-index', archive).scrollTop = 0
  })
  required('button', archive).addEventListener('click', () => archive.close())
  // The header and list occupy the whole dialog, leaving only its backdrop.
  archive.addEventListener('click', event => {
    if (event.target === archive) archive.close()
  })
}
