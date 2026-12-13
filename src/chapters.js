import './chapters.css'

const local = document.querySelector('.local-time')
const clock = new Intl.DateTimeFormat('en-US', {
  timeZone:'America/Vancouver',hour:'numeric',minute:'2-digit',hour12:true,
})
function updateClock() {
  const now = new Date()
  const time = local.querySelector('time')
  time.textContent = clock.format(now)
  time.dateTime = now.toISOString()
  const parts = Object.fromEntries(clock.formatToParts(now).map(({type,value}) => [type, value]))
  local.querySelector('.hour-hand').style.transform = 'rotate('+(parts.hour*30+parts.minute*.5)+'deg)'
  local.querySelector('.minute-hand').style.transform = 'rotate('+(parts.minute*6)+'deg)'
  setTimeout(updateClock,60000-now.getSeconds()*1000)
}
updateClock()
