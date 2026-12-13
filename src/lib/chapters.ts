import { required } from './dom.ts'

export function initClock(): void {
  const local = required('.local-time')
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone:'America/Vancouver',hour:'numeric',minute:'2-digit',hour12:true,
  })
  function updateClock() {
    const now = new Date()
    const time = required<HTMLTimeElement>('time', local)
    time.textContent = clock.format(now)
    time.dateTime = now.toISOString()
    const parts = Object.fromEntries(clock.formatToParts(now).map(({type,value}) => [type, value]))
    required<SVGElement>('.hour-hand', local).style.transform = 'rotate('+(Number(parts.hour)*30+Number(parts.minute)*.5)+'deg)'
    required<SVGElement>('.minute-hand', local).style.transform = 'rotate('+(Number(parts.minute)*6)+'deg)'
    setTimeout(updateClock,60000-now.getSeconds()*1000)
  }
  updateClock()
}
