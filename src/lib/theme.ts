import { required } from './dom.ts'

declare global {
  interface WindowEventMap {
    themechange: Event
  }
}

const storageKey = 'sk-theme'

export function initTheme(): void {
  const root = document.documentElement
  const themeColor = required<HTMLMetaElement>('meta[name="theme-color"]')
  const buttons = document.querySelectorAll<HTMLButtonElement>('.theme-toggle')
  const system = matchMedia('(prefers-color-scheme: dark)')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let preference: string | null = null
  try { preference = localStorage.getItem(storageKey) } catch {}

  function applyTheme() {
    const dark = preference === 'dark' || (preference !== 'light' && system.matches)
    const theme = dark ? 'dark' : 'light'
    const changed = root.dataset.theme !== theme
    root.dataset.theme = theme
    themeColor.content = getComputedStyle(root).getPropertyValue('--paper').trim()
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(dark))
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
    }
    if (changed) window.dispatchEvent(new Event('themechange'))
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem(storageKey, preference) } catch {}
      if (!document.startViewTransition || root.dataset.motion !== 'on' || reducedMotion.matches) {
        applyTheme()
        return
      }
      const rect = button.getBoundingClientRect()
      root.style.setProperty('--reveal-from', `${rect.left + rect.width/2}px ${rect.top + rect.height/2}px`)
      document.startViewTransition(applyTheme)
    })
  }

  system.addEventListener('change', applyTheme)
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) {
      preference = event.newValue
      applyTheme()
    }
  })
  applyTheme()
}
