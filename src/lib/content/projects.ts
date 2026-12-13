export interface Project {
  id: 'spectrumx' | 'vitapulse' | 'spiralflow' | 'tempbid'
  name: string
  caption: string
  stack: string[]
  src: string
  phones?: boolean
  alt: string
  detail: string
}

/** The featured projects, in the order Work lists them. */
export const projects: Project[] = [
  {
    id: 'spectrumx',
    name: 'SpectrumX',
    caption: 'I built SpectrumX so researchers can record and compare live signals from multiple biosensors at once.',
    stack: ['TypeScript', 'Rust', 'C'],
    src: '/projects/spectrumx.webp',
    alt: 'SpectrumX showing synchronized sensor traces across multiple channels',
    detail: 'SpectrumX collects signals from several devices in parallel. I worked with the University of Cambridge to stream that data into ICM+ in real time over TCP.',
  },
  {
    id: 'vitapulse',
    name: 'VitaPulse',
    caption: 'I built a smartwatch app that uses on-device machine learning to detect signs of cardiac arrest.',
    stack: ['Kotlin', 'Java'],
    src: '/projects/vitapulse.webp',
    phones: true,
    alt: 'VitaPulse activity history, live heart rate and emergency alert screens',
    detail: 'The watch reads an optical pulse signal and runs a machine learning model locally. The companion app displays the live readings and a countdown before an emergency alert.',
  },
  {
    id: 'spiralflow',
    name: 'SpiralFlow',
    caption: 'I built a planning tool that lets surgeons adjust a 3D model and see the matching 2D pattern in real time.',
    stack: ['TypeScript', 'C++'],
    src: '/projects/spiralflow.webp',
    alt: 'SpiralFlow 3D model with controls for radius, height and cut angle',
    detail: 'SpiralFlow models tissue for pharyngeal reconstruction. A change to the radius, height or cut angle updates the 3D geometry and the printable pattern.',
  },
  {
    id: 'tempbid',
    name: 'Tempbid',
    caption: 'I led development of a marketplace where dental professionals find shifts and connect with clinics.',
    stack: ['TypeScript', 'NestJS', 'WebSocket'],
    src: '/projects/tempbid.webp',
    phones: true,
    alt: 'Tempbid shift filters, a dental hygienist opportunity and the clinic profile',
    detail: 'Dental professionals can filter shifts by pay and distance, review a clinic’s profile and send a bid. I built the backend for live updates between applicants and clinics.',
  },
]

/** Everything the All projects dialog lists, by group. */
export const archive = [
  {
    title: 'Software',
    projects: [
      { name: 'SpectrumX', summary: 'Live biosensor recording', url: 'https://sadrakhosravi.com/portfolio/spectrumx/' },
      { name: 'VitaPulse', summary: 'Smartwatch cardiac monitoring', url: 'https://sadrakhosravi.com/portfolio/vitapulse/' },
      { name: 'Spectrum Simulator', summary: 'API testing for developers', url: 'https://sadrakhosravi.com/portfolio/spectrum-simulator/' },
      { name: 'Tempbid Mobile App', summary: 'Dental staffing marketplace', url: 'https://sadrakhosravi.com/portfolio/tempbid-mobile-app/' },
      { name: 'SpiralFlow Web App', summary: 'Surgical planning in 2D and 3D', url: 'https://sadrakhosravi.com/portfolio/spiralflow-web-app/' },
    ],
  },
  {
    title: 'Websites',
    projects: [
      { name: 'Dory Cakes', summary: 'Custom cakes and desserts', url: 'https://dorycakes.ca' },
      { name: 'CookiesByJohn', summary: 'Vancouver bakery', url: 'https://cookiesbyjohn.com' },
      { name: 'EASF 2022', summary: 'East Asia conference', url: 'https://easf2022.org' },
      { name: 'Metropole Group', summary: 'Real estate development', url: 'https://metropolegroup.ca/' },
    ],
  },
]
