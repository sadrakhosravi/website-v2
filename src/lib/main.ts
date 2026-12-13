import { initArchive } from './archive.ts'
import { initClock } from './chapters.ts'
import { initClosing } from './closing.ts'
import { required } from './dom.ts'
import { mountSculpture } from './sculpture.ts'
import { initTheme } from './theme.ts'
import { initWork } from './work.ts'

export function init(): void {
  initWork()
  initClock()
  initArchive()
  initClosing()
  initTheme()

  const menu = required<HTMLDialogElement>('#menu')
  const toggle = required('[aria-controls="menu"]')
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded','true')
    menu.showModal()
  })
  menu.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a, button')) menu.close()
  })
  menu.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'))
  window.addEventListener('resize', () => {
    if (menu.open && !toggle.offsetWidth) menu.close()
  })

  mountSculpture(required<HTMLCanvasElement>('#sculpture'))
}
