import { useEffect, useRef } from 'react'
import { Cup } from './Hero'

export function CoffeeBreaks() {
  const marks = [
    ['Good coffee', 'M5 7Q3 4 6 4Q7 4 8 6Q10 3 12 5Q14 7 8 11Z'],
    ['Time to work', 'M4 6Q8 2 12 6M6 8Q8 6 10 8M8 10h.1'],
    ['Catch up', 'M5 6a1 1 0 1 0 .1 0M10 6a1 1 0 1 0 .1 0M4 10q1-4 3-1h2q2-3 3 1'],
    ['Share a bite', 'M5 4v3q1 2 2 0V4M6 8v4M10 4v8'],
    ['Quiet moments', 'M10 4Q4 5 6 10Q10 14 12 9Q8 10 10 4Z'],
  ]
  return <section className="breaks wrap"><h2>What brings you in?</h2><ul>{marks.map(([label,d])=><li key={label}>
    <svg width="15" height="15" viewBox="0 0 19 16" aria-hidden="true"><path d="M14 5q8-1 2 6h-2" fill="none" stroke="currentColor"/><circle cx="8" cy="8" r="7" fill="var(--caramel)" stroke="currentColor"/><path d={d} stroke="var(--cream)" fill="none" strokeWidth="1.3" strokeLinecap="round"/></svg>{label}</li>)}</ul></section>
}

export function PourStory() {
  const panel = useRef<HTMLElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const pourSource = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const story = panel.current
    const track = rail.current
    const source = pourSource.current
    if (!story || !track || !source) return
    const masthead = document.querySelector('.masthead')

    const update = () => {
      const { top, height } = story.getBoundingClientRect()
      const headerHeight = masthead?.clientHeight ?? 0
      const distance = Math.max(1, height - (window.innerHeight - headerHeight))
      const progress = Math.min(1, Math.max(0, (headerHeight - top) / distance))
      const pourSpace = track.getBoundingClientRect().bottom - source.getBoundingClientRect().top
      story.style.setProperty('--pour', String(progress))
      story.style.setProperty('--pour-space', `${pourSpace}px`)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return <section className="pour-story" ref={panel}>
    <div className="pour-rail" ref={rail} aria-hidden="true">
      <div className="pour-source" ref={pourSource}>
        <svg viewBox="0 0 100 110"><g stroke="var(--coffee)" strokeWidth="3" strokeLinejoin="round"><path d="M60 32q40-8 20 31l-7-6q16-19-9-14" fill="none"/><path d="m11 26 13 6 43-3-7 36H36L23 40Z" fill="var(--tan)"/><path d="m26 30 18-13 21 10Z" fill="var(--caramel)"/><path d="m38 65-10 25 41 1-10-26Z" fill="var(--tan)"/><path d="m43 34 4 27m2 9-4 16" fill="none"/></g></svg>
        <span className="pour-stream" />
      </div>
      <Cup className="pour-cup" />
    </div>
    <div className="pour-copy">
      <h1>A little room to unwind.</h1>
      <p>Sukoon The Cafe was created with the idea of offering more than just food and coffee — we wanted to create a space that feels warm, comforting, and peaceful in the middle of everyday chaos. Inspired by the meaning of “Sukoon,” every corner of our café is designed to help people slow down, relax, and enjoy moments that truly matter.</p>
      <p>From handcrafted coffees and refreshing mocktails to creamy pastas, indulgent waffles, pizzas, desserts, and comfort food favorites, every item on our menu is prepared with care, quality ingredients, and a touch of warmth. Whether it’s a quick coffee break, a peaceful solo evening, a work session, or long conversations with friends, Sukoon is built to be a place where memories are made naturally.</p>
      <p>Our cafés combine cozy interiors, aesthetic ambience, soothing music, and comforting flavors to create an experience that feels both modern and familiar. We believe cafés should not just serve food — they should create feelings, conversations, and moments people want to return to.</p>
      <p>As a growing café chain, Sukoon continues to bring the same warmth, comfort, and welcoming atmosphere across every location. No matter which Sukoon you visit, our goal remains the same — to serve comforting experiences, meaningful moments, and a little bit of peace in every sip and every bite.</p>
      <p className="pour-closing">At Sukoon, it’s never just about coffee.<br />It’s about comfort, conversations, and finding your little pause in the middle of life.</p>
    </div>
  </section>
}

