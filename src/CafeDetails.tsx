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

export function PourStory({ story }: {story?:string}) {
  const panel=useRef<HTMLElement>(null)
  useEffect(()=>{
    const el=panel.current!
    const update=()=>{
      const box=el.getBoundingClientRect()
      const fraction=Math.min(1,Math.max(0,(window.innerHeight*.55-box.top)/Math.max(1,box.height-window.innerHeight*.52)))
      el.style.setProperty('--pour',String(fraction))
    }
    update()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update)}
  },[])
  return <section className="pour-story" ref={panel}>
    <div className="pour-rail" aria-hidden="true"><svg viewBox="0 0 100 110"><g stroke="var(--coffee)" strokeWidth="3" strokeLinejoin="round"><path d="M60 32q40-8 20 31l-7-6q16-19-9-14" fill="none"/><path d="m11 26 13 6 43-3-7 36H36L23 40Z" fill="var(--tan)"/><path d="m26 30 18-13 21 10Z" fill="var(--caramel)"/><path d="m38 65-10 25 41 1-10-26Z" fill="var(--tan)"/><path d="m43 34 4 27m2 9-4 16" fill="none"/></g></svg><i/><Cup className="pour-cup"/></div>
    <div className="pour-copy"><h1>A little room to unwind.</h1><p>{story}</p><h2>Between the first sip and the last.</h2><p>Open a book. Pull another chair up to the table. Some visits last just long enough for a coffee, and some turn into a whole afternoon.</p><h2>Stay for the company.</h2><p>When the cups are empty, there’s still time for one more story.</p></div>
  </section>
}

