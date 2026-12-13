import type { Attachment } from 'svelte/attachments'

/** Marks the element .offscreen while it is outside the viewport, which pauses its CSS animations (see style.css). */
export const offscreen: Attachment = element => {
  const observer = new IntersectionObserver(entries => {
    element.classList.toggle('offscreen', !entries[entries.length-1].isIntersecting)
  })
  observer.observe(element)
  return () => observer.disconnect()
}
