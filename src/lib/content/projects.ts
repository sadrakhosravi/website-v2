export interface Project {
  id: 'spectrumx' | 'vitapulse' | 'spiralflow' | 'tempbid'
  name: string
  caption: string
  /** Words after the name in the page title. */
  summary: string
  /** The page's meta description. */
  description: string
  stack: string[]
  src: string
  /** Pixel size of `src`. */
  width: number
  height: number
  phones?: boolean
  alt: string
  detail: string
  /** The project page's facts row and highlights. */
  role: string
  year?: string
  platform: string
  highlights: { title: string; text: string }[]
}

/** The address of a project's page; the route writes each one as a folder with an index.html. */
export const projectPath = (id: Project['id']): string => `/work/${id}/`

/** The featured projects, in the order Work lists them. */
export const projects: Project[] = [
  {
    id: 'spectrumx',
    name: 'SpectrumX',
    caption: 'I built SpectrumX so researchers can record and compare live signals from multiple biosensors at once.',
    summary: 'biosensor data acquisition',
    description: 'SpectrumX records and compares live signals from several biosensors at once. I built it at UBC’s Implantable Biosensing Lab with TypeScript, Rust and C.',
    stack: ['TypeScript', 'Rust', 'C'],
    src: '/projects/spectrumx.webp',
    width: 1919,
    height: 1079,
    alt: 'SpectrumX showing synchronized sensor traces across multiple channels',
    detail: 'SpectrumX collects signals from several devices in parallel. I worked with the University of Cambridge to stream that data into ICM+ in real time over TCP.',
    role: 'Software Engineer, UBC Implantable Biosensing Lab',
    year: '2021',
    platform: 'Mac and Windows',
    highlights: [
      { title: 'Many sensors at once', text: 'SpectrumX records signals from several biosensors at once on multiple threads, so researchers can compare them live.' },
      { title: 'Signal processing in Rust', text: 'Alongside SpectrumX, I wrote SpectreX, a Rust toolbox with IIR filters, cyclic measurements and motion artifact removal.' },
      { title: 'Tissue perfusion research', text: 'I researched a Tissue Perfusion Index and wrote a real-time algorithm that assesses tissue perfusion from NIRS sensors.' },
      { title: 'A simulator for developers', text: 'I also built Spectrum Simulator, a simulated version of Spectrum for third-party developers to test their API integration.' },
    ],
  },
  {
    id: 'vitapulse',
    name: 'VitaPulse',
    caption: 'I built a smartwatch app that uses on-device machine learning to detect signs of cardiac arrest.',
    summary: 'smartwatch cardiac monitoring',
    description: 'I co-founded VitaPulse and built its Wear OS app, which detects signs of cardiac arrest with a machine learning model that runs on the watch itself.',
    stack: ['Kotlin', 'Java'],
    src: '/projects/vitapulse.webp',
    width: 1536,
    height: 1114,
    phones: true,
    alt: 'VitaPulse screens: alert history, live heart rate, ECG and SpO2, and a cardiac arrest alert counting down to an emergency SOS',
    detail: 'The watch reads an optical pulse signal and runs a machine learning model locally. The companion app displays the live readings and a countdown before an emergency alert.',
    role: 'Co-founder & Software Engineer',
    year: '2024',
    platform: 'Wear OS and mobile',
    highlights: [
      { title: 'Detection on the watch', text: 'A Kotlin Wear OS app reads the watch’s optical pulse (PPG) sensor and runs the machine learning model on the device.' },
      { title: 'Time to cancel', text: 'The companion app shows live readings and counts down before an emergency alert, so the wearer has time to cancel it.' },
      { title: 'Kotlin Multiplatform', text: 'I built the mobile app with Kotlin Multiplatform and brought in real-time health data through the Samsung Health Privilege SDK.' },
      { title: 'API and database', text: 'I designed the API and database on Turso and Supabase to manage user data and support WebSocket connections.' },
    ],
  },
  {
    id: 'spiralflow',
    name: 'SpiralFlow',
    caption: 'I built a planning tool that lets surgeons adjust a 3D model and see the matching 2D pattern in real time.',
    summary: 'surgical planning in 2D and 3D',
    description: 'I designed and built SpiralFlow, a web app for pharyngeal reconstruction. Surgeons adjust a 3D model and see the matching printable 2D pattern in real time.',
    stack: ['TypeScript', 'C++'],
    src: '/projects/spiralflow.webp',
    width: 2400,
    height: 1236,
    alt: 'SpiralFlow 3D model with controls for radius, height and cut angle',
    detail: 'SpiralFlow models tissue for circumferential pharyngeal reconstruction. A change to the radius, height or cut angle updates the 3D geometry and the printable pattern.',
    role: 'Interface design and development',
    platform: 'Web',
    highlights: [
      { title: 'Real-time 2D and 3D', text: 'The web app renders the 3D model and its 2D pattern in real time, using a proprietary algorithm.' },
      { title: 'Design to code', text: 'I designed and developed SpiralFlow, from the interface surgeons use to the rendering behind it.' },
    ],
  },
  {
    id: 'tempbid',
    name: 'Tempbid',
    caption: 'I led development of a marketplace where dental professionals find shifts and connect with clinics.',
    summary: 'dental staffing marketplace',
    description: 'I led development of Tempbid, a marketplace where dental professionals bid on shifts at clinics. We shipped the web, iOS and Android apps in under a year.',
    stack: ['TypeScript', 'NestJS', 'WebSocket'],
    src: '/projects/tempbid.webp',
    width: 1024,
    height: 848,
    phones: true,
    alt: 'Tempbid shift filters, a dental hygienist opportunity and the clinic profile',
    detail: 'Dental professionals can filter shifts by pay and distance, review a clinic’s profile and send a bid. I built the backend for live updates between applicants and clinics.',
    role: 'Lead Software Engineer',
    year: '2023–2024',
    platform: 'Web, iOS and Android',
    highlights: [
      { title: 'Three platforms in a year', text: 'I led a small team in sprints, and we shipped the web, iOS and Android apps in less than a year.' },
      { title: 'Live bidding', text: 'I built the API with NestJS and TypeScript, with WebSockets that keep shift bids in sync between applicants and clinics.' },
      { title: 'Web and mobile apps', text: 'I built the web app with React and TypeScript, and the React Native app we published on the App Store and Google Play.' },
    ],
  },
]

/** Everything the All projects dialog lists, by group. Root-relative urls are this site's project pages. */
export const archive = [
  {
    title: 'Software',
    projects: [
      { name: 'SpectrumX', summary: 'Live biosensor recording', url: projectPath('spectrumx') },
      { name: 'VitaPulse', summary: 'Smartwatch cardiac monitoring', url: projectPath('vitapulse') },
      { name: 'Spectrum Simulator', summary: 'API testing for developers', url: projectPath('spectrumx') },
      { name: 'Tempbid Mobile App', summary: 'Dental staffing marketplace', url: projectPath('tempbid') },
      { name: 'SpiralFlow Web App', summary: 'Surgical planning in 2D and 3D', url: projectPath('spiralflow') },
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
