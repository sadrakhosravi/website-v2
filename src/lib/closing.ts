import { required } from './dom.ts'

export function initClosing(): void {
  const closing = required('.closing')
  const email = required('.email', closing)
  const copy = required('.copy', closing)
  const feedback = required('.copy-feedback', closing)
  required('.year', closing).textContent = String(new Date().getFullYear())

  let clearFeedback: ReturnType<typeof setTimeout> | undefined
  copy.addEventListener('click', async () => {
    clearTimeout(clearFeedback)
    try {
      await navigator.clipboard.writeText(email.textContent.trim())
      copy.classList.add('copied')
      feedback.textContent = 'Email copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(email)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      feedback.textContent = 'Email selected. Use Copy to save it.'
    }
    clearFeedback = setTimeout(() => {
      copy.classList.remove('copied')
      feedback.textContent = ''
    }, 2400)
  })
}
