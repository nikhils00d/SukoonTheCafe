import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import { Cup, Hero } from './Hero'
import { menuHighlights, seed, type Content, type GalleryImage, type MenuItem, type Outlet, type Settings } from '../shared/content'
import { CoffeeBreaks, PourStory } from './CafeDetails'
import { GalleryPage, Photo } from './GalleryPage'
import './styles.css'

const links = { menu: '/menu/', outlets: '/locate-us/', story: '/about/', gallery: '/gallery/', contact: '/contact/' }
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 })

function Emblem() {
  const [available, setAvailable] = useState(true)
  if (available) return <img className="emblem" width="54" height="54" src="/media/emblem.webp" alt="" onError={() => setAvailable(false)} />
  return <span className="emblem emblem-text" lang="hi" aria-hidden="true">सुकून</span>
}

function Header() {
  const [expanded, setExpanded] = useState(false)
  const { pathname } = useLocation()
  const navigation = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => { setExpanded(false) }, [pathname])
  useEffect(() => {
    if (!expanded) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !navigation.current?.contains(event.target)) setExpanded(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setExpanded(false)
      toggle.current?.focus()
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [expanded])

  return <header className="masthead">
    <a className="skip-main" href="#main">Skip to content</a>
    <div className="masthead-inner">
      <Link className="brand" to="/" aria-label="Sukoon The Cafe home"><Emblem /><span>Sukoon<span className="brand-sub"> THE CAFE</span></span></Link>
      <nav aria-label="Main navigation" ref={navigation}>
        <div className="desktop-nav">
          <NavLink to={links.story}>Our Story</NavLink>
          <NavLink to={links.gallery}>Gallery</NavLink>
        </div>
        <NavLink to={links.menu}>Menu</NavLink>
        <NavLink className="nav-button" to={links.outlets}>Find a Café <span aria-hidden="true">↗</span></NavLink>
        <button className="mobile-nav-toggle" type="button" ref={toggle} aria-label="More navigation" aria-expanded={expanded} aria-controls="mobile-navigation" onClick={() => setExpanded(!expanded)}>
          <span aria-hidden="true">⋯</span>
        </button>
        <div className="mobile-nav-panel" id="mobile-navigation" hidden={!expanded}>
          <NavLink to={links.story} onClick={() => setExpanded(false)}>Our Story</NavLink>
          <NavLink to={links.gallery} onClick={() => setExpanded(false)}>Gallery</NavLink>
          <NavLink to={links.outlets} onClick={() => setExpanded(false)}>Outlets</NavLink>
          <NavLink to={links.contact} onClick={() => setExpanded(false)}>Contact</NavLink>
        </div>
      </nav>
    </div>
  </header>
}

function Footer({ instagram }: { instagram?: string }) {
  return <footer className="paper footer">
    <div className="wrap footer-inner">
      <Link className="brand" to="/" aria-label="Sukoon The Cafe home"><Emblem /><span>Sukoon<span className="brand-sub"> THE CAFE</span></span></Link>
      <nav aria-label="Footer navigation">
        <Link to={links.menu}>Menu</Link><Link to={links.outlets}>Outlets</Link>
        <Link to={links.story}>Our Story</Link><Link to={links.gallery}>Gallery</Link><Link to={links.contact}>Contact</Link>
        {instagram && <a href={instagram}>Instagram <span aria-hidden="true">↗</span></a>}
      </nav>
      <small>Chhattisgarh, India</small>
    </div>
  </footer>
}

function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link className="text-link" to={to}>{children} <span aria-hidden="true">↗</span></Link>
}

function Gallery({ photos, instagram }: { photos: GalleryImage[]; instagram?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const [selected, setSelected] = useState<GalleryImage | null>(null)

  if (!photos.length) return instagram ? <p>See more of Sukoon on <a href={instagram}>Instagram ↗</a>.</p> : <p>Photos will be added here.</p>
  return <>
    <div className="photo-spread">
      {photos.map(photo => <figure key={photo.key} className="print">
        <button type="button" aria-label={'View photograph: ' + photo.caption} onClick={(event) => {
          opener.current = event.currentTarget
          setSelected(photo)
          dialog.current?.showModal()
        }}><Photo photo={photo} /></button>
        <figcaption>{photo.caption}</figcaption>
      </figure>)}
    </div>
    <dialog ref={dialog} className="lightbox" aria-label="Gallery photograph" onClose={() => {
      setSelected(null)
      opener.current?.focus()
    }} onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
      <div className="lightbox-inner">
        <button type="button" autoFocus onClick={() => dialog.current?.close()}>Close <span aria-hidden="true">×</span></button>
        {selected && <figure>
          <img src={selected.src} alt={selected.alt} width={selected.width} height={selected.height} />
          <figcaption>{selected.caption}</figcaption>
        </figure>}
      </div>
    </dialog>
  </>
}

function CityPicker({ outlets, detail = false }: { outlets: Outlet[]; detail?: boolean }) {
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState('')
  const key = detail ? params.get('city') : open
  const CityHeading = detail ? 'h2' : 'h3'
  if (!outlets.length) return <p>Outlet information will be available here.</p>
  return <div className="cities">
    {outlets.map(outlet => {
      const active = outlet.key === key
      return <article key={outlet.key}>
        <CityHeading className="city-heading"><button type="button" aria-expanded={active} aria-controls={'city-' + outlet.key} onClick={() => {
          const next = active ? '' : outlet.key
          if (detail) setParams(next ? { city: next } : {}, { replace: true, preventScrollReset: true })
          else setOpen(next)
        }}>{outlet.city}<span aria-hidden="true">{active ? '−' : '+'}</span></button></CityHeading>
        <div id={'city-' + outlet.key} className="city-detail" hidden={!active}>
          {active && outlet.mapEmbed && <iframe className="map-preview" title={outlet.city + " café map"} loading="lazy" src={outlet.mapEmbed} referrerPolicy="no-referrer-when-downgrade" />}
          {outlet.image && active && <div className="city-photo"><img src={outlet.image} alt={'Sukoon in ' + outlet.city} width="420" height="315" loading="lazy" /></div>}
          <div>
            <p>{outlet.address || 'Chhattisgarh'}</p>
            {outlet.hours && <p>{outlet.hours}</p>}
            {!outlet.address && !outlet.hours && !outlet.phone && !outlet.directions && <p>Outlet details will be added once confirmed.</p>}
            <div className="actions">
              {outlet.placeUrl && <a className="text-link" href={outlet.placeUrl}>View on Google Maps</a>}
              {outlet.directions && <a className="text-link" href={outlet.directions}>Directions ↗</a>}
              {outlet.phone && <a className="text-link" href={'tel:' + outlet.phone}>Call {outlet.city}</a>}
            </div>
          </div>
        </div>
      </article>
    })}
  </div>
}

function MenuList({ items, compact = false }: { items: MenuItem[]; compact?: boolean }) {
  const categories = new Map<string, MenuItem[]>()
  for (const item of items) {
    const entries = categories.get(item.category)
    if (entries) entries.push(item)
    else categories.set(item.category, [item])
  }
  if (compact) return <ul className="highlight-list">
    {menuHighlights.flatMap(key => {
      const item = items.find(item => item.key === key)
      return item ? [<li key={key}><span>{item.name}</span><span className="flourish" aria-hidden="true">✦</span></li>] : []
    })}
  </ul>

  if (!items.length) return <p>Menu details will be added here.</p>
  return <>
    <nav aria-label="Menu categories" className="category-links">
      {[...categories.keys()].map((name, index) => <a key={name} href={'#category-' + index}>{name}</a>)}
    </nav>
    <div className="menu-categories">
      {[...categories.entries()].map(([name, entries], index) => <section key={name} id={'category-' + index} className="menu-category">
        <h2>{name}</h2>
        <ul>{entries.map(item => <li key={item.key}>
          <div><h3>{item.name}</h3><p>{item.description}</p></div>
          {item.priceVerified && item.priceInPaise !== undefined && <span>{rupees.format(item.priceInPaise / 100)}</span>}
        </li>)}</ul>
      </section>)}
    </div>
  </>
}

function Story({ settings }: { settings: Settings | null }) {
  return <section className="story" id="story" tabIndex={-1}>
    <div className="story-lead wrap"><h2>A little room to unwind.</h2><p>{settings?.story}</p></div>
  </section>
}

function Home({ content }: { content: PageContent }) {
  return <>
    <Hero />
    <Story settings={content.settings} />
    <CoffeeBreaks />
    <section className="paper section menu-spread">
      <div className="wrap menu-spread-inner">
        <div><h2>Crafted with love,<br />served with Sukoon.</h2><TextLink to={links.menu}>Explore Full Menu</TextLink></div>
        <div className="menu-sheet"><div aria-hidden="true" className="sheet-art"><Cup /></div><MenuList items={content.menu} compact /></div>
      </div>
    </section>
    <section className="section gallery-section">
      <div className="wrap"><h2>Inside Sukoon</h2><Gallery photos={content.gallery.slice(0, 4)} instagram={content.settings?.instagram} />
        {content.gallery.length > 0 && <TextLink to={links.gallery}>See the gallery</TextLink>}
      </div>
    </section>
    <section className="section outlet-section">
      <div className="wrap outlet-spread"><div><h2>Find Your Sukoon</h2><TextLink to={links.outlets}>Explore our cafés</TextLink></div><CityPicker outlets={content.outlets} /></div>
    </section>
    <section className="paper section closing">
      <div className="wrap"><Cup className="closing-cup" /><h2>Find your moment of Sukoon.</h2>
        <div className="actions"><TextLink to={links.menu}>Menu</TextLink><TextLink to={links.outlets}>Outlets</TextLink>
          {content.settings?.instagram && <a className="text-link" href={content.settings.instagram}>Instagram ↗</a>}
        </div>
      </div>
    </section>
  </>
}

function Page({ title, children }: { title: string; children: ReactNode }) {
  return <section className="paper inner-page"><div className="wrap"><h1>{title}</h1>{children}</div></section>
}

type PageContent = Omit<Content, 'settings'> & { settings: Settings | null }

function Tracking({ url }: { url?: string }) {
  const external = url && new URL(url).origin !== window.location.origin
  return <Page title="Order tracking">
    <p className="reading">Have your order ID and billing email from the order confirmation handy.</p>
    {external && <a className="text-link" href={url}>Open the order tracker ↗</a>}
    {!external && <p className="reading">Use the tracking link in your order confirmation.</p>}
  </Page>
}
const pageTitles: Record<string, string> = {
  '/about': 'Our Story', '/gallery': 'Inside Sukoon', '/menu': 'Menu', '/locate-us': 'Find a Café', '/contact': 'Contact', '/track-order': 'Order tracking',
}
function App() {
  const [content, setContent] = useState<PageContent>(seed)
  const previousPath = useRef('')
  const location = useLocation()
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/content', { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (result && Array.isArray(result.menu) && Array.isArray(result.outlets) && Array.isArray(result.gallery)) setContent(result)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  useEffect(() => {
    const path = location.pathname.replace(/\/$/, '')
    document.title = pageTitles[path] ? pageTitles[path] + ' | Sukoon The Cafe' : 'Sukoon The Cafe | Chhattisgarh'
    if (previousPath.current && previousPath.current !== location.pathname) {
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
    previousPath.current = location.pathname
  }, [location.pathname, location.hash])

  return <>
    <Header />
    <main id="main" ref={main} tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Home content={content} />} />
        <Route path="/menu" element={<Page title="The Menu"><div className="full-menu"><a className="nav-button" href="/media/full-menu.pdf" target="_blank" rel="noreferrer">Open the full menu with prices ↗</a><details><summary>Read the menu here</summary><iframe title="Full Sukoon café menu with prices" src="/media/full-menu.pdf" loading="lazy" /></details></div><MenuList items={content.menu} /></Page>} />
        <Route path="/locate-us" element={<Page title="Find a Café"><CityPicker outlets={content.outlets} detail /></Page>} />
        <Route path="/gallery" element={<GalleryPage photos={content.gallery} instagram={content.settings?.instagram} />} />
        <Route path="/about" element={<PourStory />} />
        <Route path="/services" element={<Navigate replace to={links.story} />} />
        <Route path="/contact" element={<Page title="Contact"><p className="reading">Choose a café for local contact details, or get in touch on Instagram.</p>
          <div className="actions"><TextLink to={links.outlets}>Choose a café</TextLink>
            {content.settings?.instagram && <a className="text-link" href={content.settings.instagram}>Instagram ↗</a>}
          </div></Page>} />
        <Route path="/track-order" element={<Tracking url={content.settings?.trackingUrl} />} />
        <Route path="*" element={<Page title="Page unavailable"><TextLink to="/">Back to Sukoon</TextLink></Page>} />
      </Routes>
    </main>
    <Footer instagram={content.settings?.instagram} />
  </>
}

createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>)

