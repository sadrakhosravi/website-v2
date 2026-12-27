export interface Project {
  id: 'spectrumx' | 'vitapulse' | 'spiralflow' | 'tempbid' | 'document-search' | 'minim'
  name: string
  caption: string
  /** Words after the name in the page title and on the share card. */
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
  /** Where `src` is not a plain screenshot, what it is. */
  note?: string
  /** Where to see the project itself. */
  link?: { label: string; url: string }
  /** The case study: how it works, a figure that explains it, and what was measured. */
  steps?: { title: string; text: string }[]
  figure?: { src: string; width: number; height: number; alt: string; caption: string }
  results?: { value: string; title: string; text: string }[]
}

/** The address of a project's page; the route writes each one as a folder with an index.html. */
export const projectPath = (id: Project['id']): string => `/work/${id}/`

/** A screenshot with its smaller copies, <name>-800.webp and <name>-1200.webp, for the browser to pick from. */
export const srcset = ({ src, width }: { src: string; width: number }): string =>
  [...[800, 1200].filter(size => size < width).map(size => `${src.replace('.webp', `-${size}.webp`)} ${size}w`), `${src} ${width}w`].join(', ')

/** Every project with a page. The first four are the featured ones, in the order Work lists them. */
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
    steps: [
      { title: 'Record off the main thread', text: 'Most devices, the database and CSV writing run in their own workers, which keeps the interface responsive while data comes in.' },
      { title: 'Drop frames, never samples', text: 'When the interface falls behind, SpectrumX skips chart frames. Recorded samples take a separate path to disk, so a slow chart can’t cost any data.' },
      { title: 'Keep every spike visible', text: 'Zoomed-out sensor traces are drawn from stored minimums and maximums, so a spike one sample wide still shows across hours of data.' },
      { title: 'Keep long recordings fast', text: 'Each view reads just the rows it needs and draws at most 32,768 points per trace. A longer recording doesn’t make the chart slower.' },
      { title: 'Store it with Rust', text: 'A Rust module saves new data to SQLite about once a second. Reading back through a recording happens in short chunks, so those writes barely wait.' },
    ],
    results: [
      { value: '<0.5s', title: 'To read a 10-hour file', text: 'Loading the whole recording for its overview used to take 20.5 seconds.' },
      { value: '28 MB', title: 'For 20 zoomable traces', text: 'The zoom data for that same recording used to take 473 MB of memory.' },
      { value: '1.2s', title: 'To write 245,000 rows', text: 'Writing CSV straight to the file halved the time, and the output stayed identical.' },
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
    link: { label: 'Visit vitapulse.ca', url: 'https://vitapulse.ca' },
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
    year: '2024–2025',
    platform: 'Web',
    highlights: [
      { title: 'Real-time 2D and 3D', text: 'The web app renders the 3D model and its 2D pattern in real time. All of the geometry runs in the browser.' },
      { title: 'Design to code', text: 'I designed and developed SpiralFlow, from the interface surgeons use to the rendering behind it.' },
    ],
    link: { label: 'Open the app', url: 'https://spiralflow.vercel.app' },
    steps: [
      { title: 'Describe the tube', text: 'You enter a size for each end, a height and a cut angle. They are saved in the page address, so a link reopens the same model.' },
      { title: 'Cut along a spiral', text: 'The cut climbs the tube at the angle you chose. The tube gets wider or narrower on the way, so a formula gives the exact height of the cut at every point.' },
      { title: 'Lay the strip flat', text: 'The strip is split into triangles, and each one is unfolded beside its neighbour with its sides kept the same length. Nothing stretches, so the flat strip rolls back into the same tube.' },
      { title: 'Check the port', text: 'The algorithm began as a C++ program. I ported it to TypeScript to run in the browser, then compared both versions on the same inputs. All nine saved results match.' },
    ],
    figure: {
      src: '/projects/spiralflow-unfold.webp',
      width: 1920,
      height: 1080,
      alt: 'A blue tube with a white spiral cut running around it, beside the same strip laid flat as a four-sided shape with curved edges',
      caption: 'One strip, rolled up and laid flat, drawn from SpiralFlow’s own geometry code.',
    },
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
    link: { label: 'View on the App Store', url: 'https://apps.apple.com/ca/app/tempbid/id6502871194' },
  },
  {
    id: 'document-search',
    name: 'Document search',
    caption: 'I built a platform at Rio Tinto that searches over five million documents in under a second.',
    summary: '5M+ documents at Rio Tinto',
    description: 'At Rio Tinto, I built a platform that searches over five million documents in under a second, with OCR for scanned pages and AI-generated summaries.',
    stack: ['React', 'FastAPI', 'OCR'],
    src: '/projects/document-search.webp',
    width: 1920,
    height: 1080,
    alt: 'Diagram: scanned reports and digital files enter pipelines that run OCR in parallel, add AI metadata and summaries and retry what fails, then a search cluster behind a React and FastAPI app',
    note: 'A simplified diagram, not a screenshot or the exact architecture.',
    detail: 'The collection mixed digital files with scanned reports. I designed and built the platform that reads both and searches them together.',
    role: 'Data & Software Engineer, Rio Tinto',
    year: '2025',
    platform: 'Web',
    highlights: [
      { title: 'Scans you can search', text: 'OCR turns scanned pages into text, so they come up in results beside the digital files.' },
      { title: 'Summaries by AI', text: 'AI adds metadata and summaries, which cuts down on manual review.' },
      { title: 'Front to back', text: 'I built the React front end, the FastAPI back end and the pipelines that feed them.' },
    ],
    steps: [
      { title: 'Take everything in', text: 'The pipelines accept raw documents, whether they are scans or digital files.' },
      { title: 'Run OCR in parallel', text: 'OCR runs in parallel, which is how it gets through a collection this large.' },
      { title: 'Recover from failures', text: 'When something fails, the pipelines retry it and recover automatically.' },
      { title: 'Add what search needs', text: 'AI adds metadata and summaries, so documents are easier to find and quicker to judge.' },
      { title: 'Answer in under a second', text: 'A cluster of search servers shares the index. The React app reaches it through FastAPI.' },
    ],
  },
  {
    id: 'minim',
    name: 'minim',
    caption: 'I built an open-source toolkit to help GitHub Copilot start work with less to read.',
    summary: 'open-source toolkit for GitHub Copilot',
    description: 'minim is my open-source toolkit for GitHub Copilot in VS Code. It remembers project decisions, sets budgets for instructions and guards generated files.',
    stack: ['TypeScript', 'Node.js', 'VS Code API'],
    src: '/projects/minim.webp',
    width: 1920,
    height: 1080,
    alt: 'Terminal running minim: a token budget within its limit, the same budget over its limit after more rules were added, and a task packed into one prompt file',
    note: 'Real output from a small demo project, with file paths shortened.',
    detail: 'Copilot can spend a session rediscovering what the last one learned. minim gives it a searchable memory, a budget for its instructions and a check before it opens generated files.',
    role: 'Creator and developer',
    year: '2026',
    platform: 'VS Code and command line',
    highlights: [
      { title: 'A memory for decisions', text: 'Copilot gets one tool to save a project decision and one to search them. Each search returns 20 results at most.' },
      { title: 'Budgets for instructions', text: 'The main instruction file gets about 1,500 tokens. Go over, and a warning shows in VS Code and on the command line.' },
      { title: 'A guard on generated files', text: 'Before Copilot reads an npm, Yarn or pnpm lockfile, or a file in node_modules, minim asks you to confirm.' },
      { title: 'One prompt per task', text: 'minim pack gathers a task, past decisions and the files you pick into a single prompt file.' },
    ],
    link: { label: 'View the code', url: 'https://github.com/sadrakhosravi/minim' },
    steps: [
      { title: 'Hook into the session', text: 'minim runs at six points in a Copilot session, including the start, every tool call and the end of each turn. It makes no network or AI calls of its own.' },
      { title: 'Keep the session going', text: 'If a hook gets bad input or hits an error while it runs, it still sends Copilot a valid reply, so the session carries on.' },
      { title: 'Explain, don’t throw', text: 'When a memory search goes wrong, the tool says so in plain words. An error would teach the model to stop using it.' },
      { title: 'Copy, don’t install', text: 'Setup copies the compiled hooks into the project, so teammates with Node.js don’t need an npm install. The memory tools come with the VS Code extension.' },
      { title: 'Measure before claiming', text: 'I haven’t measured how many tokens it saves, so I don’t quote a number. The Marketplace release waits on that benchmark.' },
    ],
    results: [
      { value: '24ms', title: 'Per hook', text: 'Most of that is Node.js starting up. The build fails if the average passes 40ms.' },
      { value: '104', title: 'Automated tests', text: 'They run on every change, with more inside a real copy of VS Code.' },
      { value: '0', title: 'Runtime dependencies', text: 'The command-line tool and the extension each compile to a single file.' },
    ],
  },
]

/** The projects in the home page's showcase, which the sculpture lights one by one: it takes exactly four. */
export const featured = projects.slice(0, 4)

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
      { name: 'Document search', summary: 'Five million documents at Rio Tinto', url: projectPath('document-search') },
      { name: 'minim', summary: 'Open-source toolkit for GitHub Copilot', url: projectPath('minim') },
    ],
  },
  {
    title: 'Websites',
    // Archived copies stand in for sites that have closed: easf2022.org now redirects to a gambling site.
    projects: [
      { name: 'CookiesByJohn', summary: 'Vancouver bakery (archived)', url: 'https://web.archive.org/web/20240329024213/https://cookiesbyjohn.com/' },
      { name: 'EASF 2022', summary: 'East Asia conference (archived)', url: 'https://web.archive.org/web/20230203142137/https://easf2022.org/speakers/' },
      { name: 'Metropole Group', summary: 'Real estate development', url: 'https://metropolegroup.ca/' },
    ],
  },
]
