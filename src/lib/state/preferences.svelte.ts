import { flushSync } from 'svelte'

type Theme = 'light' | 'dark'

const storageKey = 'sk-theme'

export const preferences = $state({
  // Unset until mount, so the prerendered toggles keep their static markup.
  theme: undefined as Theme | undefined,
  /** False without WebGL 2, where the sculpture stays still and the motion toggles are hidden. */
  motionAvailable: true,
  motion: true,
})

// The stored choice; anything but 'light' or 'dark' follows the system.
let preference: string | null = null

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue('--paper').trim()
  preferences.theme = theme
  // A view transition snapshots the DOM as soon as its callback returns.
  flushSync()
}

/** Reads the theme the pre-paint script in app.html chose, then follows the system and other tabs. */
export function watchTheme(): () => void {
  const system = matchMedia('(prefers-color-scheme: dark)')
  const follow = () => applyTheme(preference === 'dark' || (preference !== 'light' && system.matches) ? 'dark' : 'light')
  const sync = (event: StorageEvent) => {
    if (event.key !== storageKey && event.key !== null) return
    preference = event.newValue
    follow()
  }
  try { preference = localStorage.getItem(storageKey) } catch {}
  preferences.theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  system.addEventListener('change', follow)
  addEventListener('storage', sync)
  return () => {
    system.removeEventListener('change', follow)
    removeEventListener('storage', sync)
  }
}

export function toggleTheme(button: HTMLElement): void {
  const theme = preferences.theme === 'dark' ? 'light' : 'dark'
  preference = theme
  try { localStorage.setItem(storageKey, theme) } catch {}
  if (!document.startViewTransition || !preferences.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyTheme(theme)
    return
  }
  const rect = button.getBoundingClientRect()
  document.documentElement.style.setProperty('--reveal-from', `${rect.left + rect.width/2}px ${rect.top + rect.height/2}px`)
  document.startViewTransition(() => applyTheme(theme))
}

function setMotion(on: boolean) {
  preferences.motion = on
  document.documentElement.dataset.motion = on ? 'on' : 'off'
}

/** Starts motion where the sculpture can animate, unless the system asks for reduced motion. */
export function watchMotion(available: boolean): () => void {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const reset = () => setMotion(available && !reduced.matches)
  preferences.motionAvailable = available
  reset()
  reduced.addEventListener('change', reset)
  return () => reduced.removeEventListener('change', reset)
}

export function toggleMotion(): void {
  setMotion(!preferences.motion)
}
