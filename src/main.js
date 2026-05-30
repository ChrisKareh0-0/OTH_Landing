import './style.css'

/* ================================================================
   DOT NAV — observe sections, show active dot + label, auto-hide
   ================================================================ */
const SECTION_IDS = ['top', 'systems', 'services', 'index', 'contact', 'footer-anchor']
const HIDE_DELAY  = 2000   // ms of inactivity before nav hides

// Give footer an id
const footerEl = document.querySelector('footer')
if (footerEl && !footerEl.id) footerEl.id = 'footer-anchor'

const dotNav  = document.querySelector('.dot-nav')
const items   = document.querySelectorAll('.dot-nav__item')
let hideTimer = null

function setActive(idx) {
  items.forEach((item, i) => item.classList.toggle('active', i === idx))
}

function showNav() {
  dotNav.classList.add('is-visible')
  dotNav.removeAttribute('aria-hidden')
  clearTimeout(hideTimer)
  hideTimer = setTimeout(() => {
    dotNav.classList.remove('is-visible')
    dotNav.setAttribute('aria-hidden', 'true')
  }, HIDE_DELAY)
}

// Watch each section — when one hits 30% in viewport, mark it active and flash nav
const sectionEls = SECTION_IDS.map(id => document.getElementById(id)).filter(Boolean)

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      const idx = sectionEls.indexOf(entry.target)
      if (idx === -1) return
      setActive(idx)
      showNav()
    })
  },
  { threshold: 0.3 }
)

sectionEls.forEach((el) => sectionObserver.observe(el))

// Init — show for first section on load
setActive(0)
showNav()

/* ================================================================
   CLOCK
   ================================================================ */
const clock1 = document.getElementById('local-time')
const clock2  = document.getElementById('local-time-2')

function tick() {
  const t = new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    timeZone: 'Africa/Casablanca'
  })
  if (clock1) clock1.textContent = `CMN ${t}`
  if (clock2) clock2.textContent = `Casablanca / ${t}`
}
tick()
setInterval(tick, 1000)

/* ================================================================
   HERO GLITCH WORD-SWITCHER
   ================================================================ */
const SYNONYMS     = ['Think', 'Learn', 'Adapt', 'Decide', 'Evolve', 'Execute', 'Predict', 'Scale']
const GLITCH_CHARS = '█▓▒░#@&%$!?/\\|<>[]{}^~'
const glitchEl     = document.getElementById('glitch-word')

function randomGlitch(len) {
  return Array.from({ length: len }, () =>
    GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]
  ).join('')
}

function scrambleThen(el, word, done) {
  let step = 0
  const iv = setInterval(() => {
    el.textContent = randomGlitch(word.length)
    el.setAttribute('data-text', el.textContent)
    if (++step >= 6) {
      clearInterval(iv)
      el.textContent = word
      el.setAttribute('data-text', word)
      done()
    }
  }, 40)
}

if (glitchEl) {
  let idx = 0
  setInterval(() => {
    idx = (idx + 1) % SYNONYMS.length
    const next = SYNONYMS[idx]
    glitchEl.classList.add('glitch-swap-out')
    setTimeout(() => {
      glitchEl.classList.remove('glitch-swap-out')
      glitchEl.classList.add('glitch-swap-in')
      scrambleThen(glitchEl, next, () => {
        setTimeout(() => glitchEl.classList.remove('glitch-swap-in'), 320)
      })
    }, 200)
  }, 2600)
}

/* ================================================================
   SERVICES ACCORDION
   ================================================================ */
document.querySelectorAll('.services__item').forEach((item) => {
  const trigger = item.querySelector('.services__trigger')
  const arrow   = item.querySelector('.services__arrow')
  trigger.addEventListener('click', () => {
    const willOpen = item.dataset.open !== 'true'
    document.querySelectorAll('.services__item').forEach((other) => {
      if (other === item) return
      other.dataset.open = 'false'
      other.querySelector('.services__trigger').setAttribute('aria-expanded', 'false')
      other.querySelector('.services__arrow').textContent = '+'
    })
    item.dataset.open = String(willOpen)
    trigger.setAttribute('aria-expanded', String(willOpen))
    arrow.textContent = willOpen ? '−' : '+'
  })
})

/* ================================================================
   CONTACT FORM
   ================================================================ */
const form   = document.getElementById('contact-form')
const status = document.getElementById('form-status')

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (!form.reportValidity()) return
    const submit = form.querySelector('.form__submit')
    status.dataset.state = ''
    status.textContent   = ''
    submit.disabled      = true
    submit.textContent   = 'Transmitting…'
    await new Promise((r) => setTimeout(r, 1200))
    status.dataset.state = 'ok'
    status.textContent   = '✓ Brief received — we will respond within 24h'
    form.reset()
    submit.disabled    = false
    submit.textContent = 'Transmit Brief'
    const qd = document.getElementById('queue-depth')
    if (qd) qd.textContent = (parseInt(qd.textContent) || 2) + 1
  })
}

/* ================================================================
   TOPBAR SCROLL TINT
   ================================================================ */
const topbar = document.querySelector('.topbar')
window.addEventListener('scroll', () => {
  if (topbar) topbar.style.borderBottomColor = window.scrollY > 60 ? 'rgba(170,204,0,0.3)' : ''
}, { passive: true })

/* ================================================================
   CARD REVEAL
   ================================================================ */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

if (!reduceMotion) {
  const revealStyle = document.createElement('style')
  revealStyle.textContent = `
    .sys-card, .case-card {
      opacity: 0; transform: translateY(20px);
      transition: opacity 500ms ease, transform 500ms ease;
    }
    .sys-card.revealed, .case-card.revealed { opacity: 1; transform: none; }
  `
  document.head.appendChild(revealStyle)

  let n = 0
  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        setTimeout(() => entry.target.classList.add('revealed'), (n % 4) * 80)
        n++
        revealObs.unobserve(entry.target)
      })
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
  )
  document.querySelectorAll('.sys-card, .case-card').forEach((el) => revealObs.observe(el))
}

/* ================================================================
   TERMINAL TYPEWRITER
   ================================================================ */
const terminalBody = document.getElementById('terminal-body')
let terminalDone   = false
if (terminalBody) {
  new IntersectionObserver(
    ([entry], obs) => {
      if (!entry.isIntersecting || terminalDone) return
      terminalDone = true
      obs.disconnect()
      terminalBody.querySelectorAll('.terminal__line:not(.terminal__cursor)').forEach((line, i) => {
        line.style.opacity = '0'
        setTimeout(() => { line.style.transition = 'opacity 300ms'; line.style.opacity = '1' }, i * 120)
      })
    },
    { threshold: 0.2 }
  ).observe(terminalBody)
}
