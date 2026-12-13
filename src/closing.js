import './closing.css'

const closing = document.querySelector('.closing')
const email = closing.querySelector('.email')
const copy = closing.querySelector('.copy')
const feedback = closing.querySelector('.copy-feedback')
closing.querySelector('.year').textContent = new Date().getFullYear()
const preferences = document.createElement('div')
preferences.className = 'preferences'
preferences.append(document.querySelector('.theme-toggle').cloneNode(true), document.querySelector('.controls .motion').cloneNode(true))
closing.querySelector('.chapter-heading').append(preferences)

let clearFeedback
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
    selection.removeAllRanges()
    selection.addRange(range)
    feedback.textContent = 'Email selected. Use Copy to save it.'
  }
  clearFeedback = setTimeout(() => {
    copy.classList.remove('copied')
    feedback.textContent = ''
  }, 2400)
})
