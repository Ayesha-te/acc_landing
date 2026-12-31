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

// Feature explorer tabs.
const tabs = $$('[data-tab]')
tabs.forEach((btn) =>
  btn.addEventListener('click', () => {
    press(tabs, btn)
    $$('[data-group]').forEach((g) => (g.hidden = g.dataset.group !== btn.dataset.tab))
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
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.classList.add('in')
        seen.unobserve(e.target)
      }),
    { rootMargin: '0px 0px -8% 0px' },
  )
  $$('.head, .row, .explore, .steps li, .dates, .plans, .addon, .split > h2, .faq, .cta .wrap').forEach((el) => {
    el.classList.add('reveal')
    seen.observe(el)
  })
}

$('[data-year]').textContent = new Date().getFullYear()
