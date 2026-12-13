import './archive.css'

const software = [
  ['SpectrumX', 'Live biosensor recording', 'https://sadrakhosravi.com/portfolio/spectrumx/'],
  ['VitaPulse', 'Smartwatch cardiac monitoring', 'https://sadrakhosravi.com/portfolio/vitapulse/'],
  ['Spectrum Simulator', 'API testing for developers', 'https://sadrakhosravi.com/portfolio/spectrum-simulator/'],
  ['Tempbid Mobile App', 'Dental staffing marketplace', 'https://sadrakhosravi.com/portfolio/tempbid-mobile-app/'],
  ['SpiralFlow Web App', 'Surgical planning in 2D and 3D', 'https://sadrakhosravi.com/portfolio/spiralflow-web-app/'],
]

const websites = [
  ['Dory Cakes', 'Custom cakes and desserts', 'https://dorycakes.ca'],
  ['CookiesByJohn', 'Vancouver bakery', 'https://cookiesbyjohn.com'],
  ['EASF 2022', 'East Asia conference', 'https://easf2022.org'],
  ['Metropole Group', 'Real estate development', 'https://metropolegroup.ca/'],
]

function group(title, projects) {
  return `<section>
    <h3>${title}</h3>
    <ul>${projects.map(([name, summary, url]) => `
      <li>
        <a href="${url}" target="_blank" rel="noopener noreferrer">
          <span>${name}<small>${summary}</small></span>
          <svg aria-hidden="true"><use href="#external" /></svg>
        </a>
      </li>`).join('')}
    </ul>
  </section>`
}

const archive = document.createElement('dialog')
archive.className = 'archive-modal'
archive.setAttribute('aria-labelledby', 'archive-title')
archive.innerHTML = `
  <div class="archive-head">
    <h2 id="archive-title"><svg aria-hidden="true"><use href="#asterisk" /></svg>All projects</h2>
    <button class="round" aria-label="Close project index" autofocus>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <path d="m5 5 14 14M5 19 19 5" />
      </svg>
    </button>
  </div>
  <div class="archive-index">
    ${group('Software', software)}
    ${group('Websites', websites)}
  </div>`
document.body.append(archive)

document.querySelector('.work-heading .all-work').addEventListener('click', () => {
  archive.showModal()
  archive.querySelector('.archive-index').scrollTop = 0
})
archive.querySelector('button').addEventListener('click', () => archive.close())
// The header and list occupy the whole dialog, leaving only its backdrop.
archive.addEventListener('click', event => {
  if (event.target === archive) archive.close()
})
