import './closing.css'

const closing = document.querySelector('.closing')
const email = closing.querySelector('.email')
const copy = closing.querySelector('.copy')
const feedback = closing.querySelector('.copy-feedback')
closing.querySelector('.year').textContent = new Date().getFullYear()
closing.querySelector('.chapter-heading').append(document.querySelector('.controls .motion').cloneNode(true))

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
