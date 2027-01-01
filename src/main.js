const $ = (s, root = document) => root.querySelector(s)
const $$ = (s, root = document) => [...root.querySelectorAll(s)]

// Header: solid once scrolled, plus the mobile menu.
const nav = $('[data-nav]')
const burger = $('[data-burger]')
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 12)
addEventListener('scroll', onScroll, { passive: true })
onScroll()

const setMenu = (open) => {
  nav.classList.toggle('open', open)
  burger.setAttribute('aria-expanded', String(open))
}
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')))
$$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)))
addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false))

// Pricing: billing period and the e-invoicing add-on.
const press = (buttons, active) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === active)))

const EINVOICE = { monthly: 89, yearly: 890 }
const bills = $$('[data-bill]')
const addon = $('[data-addon]')
const aed = (n) => `AED ${n.toLocaleString('en-US')}`
let period = 'yearly'

const renderPrices = () => {
  const extra = addon.checked
  $$('[data-billed]').forEach((el) => {
    const price = $('[data-price]', el.parentElement)
    const total = Number(el.dataset[period]) + (extra ? EINVOICE[period] : 0)
    // Yearly is shown per month, rounded down the same way for plan and add-on.
    const shown =
      period === 'yearly'
        ? Math.floor(el.dataset.yearly / 12) + (extra ? Math.floor(EINVOICE.yearly / 12) : 0)
        : total
    price.textContent = shown
    price.classList.remove('tick')
    void price.offsetWidth // restart the animation
    price.classList.add('tick')
    el.textContent =
      (period === 'yearly' ? `${aed(total)} billed yearly` : 'Billed monthly') + (extra ? ', with e-invoicing' : '')
  })
  $$('[data-rate]').forEach((el) => el.classList.toggle('on', el.dataset.rate === period))
}

bills.forEach((btn) =>
  btn.addEventListener('click', () => {
    press(bills, btn)
    period = btn.dataset.bill
    renderPrices()
  }),
)
addon.addEventListener('change', renderPrices)
renderPrices()

// Prices are the ones set in the app's admin panel. If they cannot be loaded, the page keeps the ones written in it.
const loadPrices = async () => {
  const res = await fetch('/api/plans')
  if (!res.ok) return
  const plans = Object.fromEntries((await res.json()).map((p) => [p.code, { monthly: Number(p.monthly_price), yearly: Number(p.annual_price) }]))
  $$('[data-billed]').forEach((el) => {
    const plan = plans[el.dataset.code]
    if (plan) Object.assign(el.dataset, plan)
  })
  if (plans.einvoicing) {
    Object.assign(EINVOICE, plans.einvoicing)
    $$('[data-einvoice]').forEach((el) => (el.textContent = EINVOICE[el.dataset.einvoice].toLocaleString('en-US')))
  }
  $('[data-from]').textContent = Math.min(...$$('[data-billed]').map((el) => Math.floor(el.dataset.yearly / 12)))
  renderPrices()
}
loadPrices().catch(() => {})

// The dark pill slides between Monthly and Yearly.
const seg = $('.seg')
const slide = () => {
  const on = $('[aria-pressed="true"]', seg)
  // Must come first: it makes the switch the box that offsetLeft is measured from.
  seg.classList.add('slide')
  seg.style.setProperty('--x', `${on.offsetLeft}px`)
  seg.style.setProperty('--w', `${on.offsetWidth}px`)
}
bills.forEach((btn) => btn.addEventListener('click', slide))
addEventListener('resize', slide)
document.fonts.ready.then(slide)

// Feature explorer tabs.
const tabs = $$('[data-tab]')
tabs.forEach((btn) =>
  btn.addEventListener('click', () => {
    press(tabs, btn)
    const swap = () => $$('[data-group]').forEach((g) => (g.hidden = g.dataset.group !== btn.dataset.tab))
    // Cross-fade between feature groups where the browser supports it.
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(swap)
    else swap()
  }),
)

// Days left until the 1 July 2027 e-invoicing date (UAE time).
const days = Math.ceil((new Date('2027-07-01T00:00:00+04:00') - Date.now()) / 864e5)
if (days > 0) {
  const el = $('[data-countdown]')
  el.textContent = `${days} ${days === 1 ? 'day' : 'days'} left`
  el.hidden = false
}

// Fade sections in as they are scrolled to.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
if ('IntersectionObserver' in window && !calm) {
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.classList.add('in')
        seen.unobserve(e.target)
      }),
    { rootMargin: '0px 0px -8% 0px' },
  )
  $$('.head, .row, .explore, .steps li, .dates, .plan, .addon, .split > h2, .faq, .cta .wrap').forEach((el) => {
    el.classList.add('reveal')
    seen.observe(el)
  })
}

$('[data-year]').textContent = new Date().getFullYear()

// Scroll progress bar and the current section in the menu.
const links = $$('.menu > a[href^="#"]:not(.btn)')
const track = () => {
  const max = document.documentElement.scrollHeight - innerHeight
  nav.style.setProperty('--progress', max > 0 ? Math.min(scrollY / max, 1) : 0)
  let current
  links.forEach((a) => {
    if ($(a.hash).getBoundingClientRect().top < innerHeight * 0.4) current = a
  })
  links.forEach((a) => a.classList.toggle('current', a === current))
}
addEventListener('scroll', track, { passive: true })
addEventListener('resize', track)
track()

// The hero invoice leans towards the mouse.
const desk = $('.desk')
if (!calm && matchMedia('(hover: hover)').matches) {
  desk.addEventListener('pointermove', (e) => {
    const r = desk.getBoundingClientRect()
    desk.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`)
    desk.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 6}deg`)
  })
  desk.addEventListener('pointerleave', () => {
    desk.style.removeProperty('--rx')
    desk.style.removeProperty('--ry')
  })
}
