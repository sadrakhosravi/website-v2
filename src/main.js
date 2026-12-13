import { mountSculpture } from './sculpture.js'
import './work.js'
import './chapters.js'
import './archive.js'
import './closing.js'
import './engineering.css'
import './theme.js'

const menu = document.querySelector('#menu')
const toggle = document.querySelector('[aria-controls="menu"]')
for (const link of document.querySelectorAll('.main-nav a')) {
  menu.querySelector('nav').append(link.cloneNode(true))
}
for (const link of document.querySelectorAll('.intro .social')) {
  menu.querySelector('.actions').append(link.cloneNode(true))
}
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded','true')
  menu.showModal()
})
menu.addEventListener('click', event => {
  if (event.target.closest('a, button')) menu.close()
})
menu.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'))
window.addEventListener('resize', () => {
  if (menu.open && !toggle.offsetWidth) menu.close()
})

mountSculpture(document.querySelector('#sculpture'))
