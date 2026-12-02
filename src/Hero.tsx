import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createCupScene } from './cup-scene'
import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react'

export function Cup({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 350 210" aria-hidden="true">
      <ellipse cx="174" cy="171" rx="127" ry="15" fill="#a66d48" opacity=".16" />
      <path d="M236 63c97-31 103 62 9 70" fill="none" stroke="#a66d48" strokeWidth="19" />
      <path d="M238 63c95-27 93 57 8 67" fill="none" stroke="#d6a780" strokeWidth="10" />
      <path d="M61 52h192c-3 61-20 99-55 110-17 6-72 6-92-2C79 149 66 110 61 52Z" fill="#d6a780" />
      <path d="M84 134c15 21 35 26 70 26h21c26 0 46-6 60-23-11 17-25 30-57 31h-48c-20 0-35-10-46-34Z" fill="#a66d48" />
      <ellipse cx="157" cy="53" rx="97" ry="5" fill="#efd3b3" />
      <path d="M76 63c2 34 12 54 28 70" fill="none" stroke="#edc6a1" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function Hero() {
  const hero = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const composition = useRef<HTMLDivElement>(null)
  const still = useRef<HTMLDivElement>(null)
  const handoff = useRef<HTMLDivElement>(null)
  const skip = useRef<HTMLAnchorElement>(null)
  const introScroll = useRef<gsap.core.Tween | null>(null)
  const [active, setActive] = useState(false)

  useLayoutEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    let cancel = () => {}
    let request = 0
    let unavailable = false
    const reset = () => {
      cancel()
      cancel = () => {}
      setActive(false)
    }
    async function update() {
      const id = ++request
      reset()
      if (query.matches || unavailable) return
      try {
        if (id !== request || !hero.current || !canvas.current) return
        const frame = hero.current
        const targetCanvas = canvas.current
        const cup = createCupScene(targetCanvas)
        gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)
        const progress = { value: 0 }
        let visible = true
        let staticEnd = false
        const draw = () => {
          const p = progress.value
          frame.toggleAttribute('data-intro-complete', p === 1)
          if (!visible) return
          const opacity = gsap.utils.clamp(0, 1, (p - .075) / .12)
          const fill = gsap.utils.clamp(0, 1, (p - .845) / .04)
          frame.toggleAttribute('data-surfaced', fill === 1)
          gsap.set(targetCanvas, { opacity: 1 - fill })
          gsap.set(still.current, { opacity: 0 })
          gsap.set(composition.current, { opacity: 1 - gsap.utils.clamp(0, 1, (p - .035) / .21), y: -110 * opacity })
          gsap.set(handoff.current, { opacity: fill })
          gsap.set(skip.current, { color: p > .86 ? 'var(--cream)' : 'var(--ink)' })
          if (p < .93 || !staticEnd) cup.render(p)
          staticEnd = p >= .93
        }
        const timeline = gsap.timeline({ paused: true, onUpdate: draw })
        timeline.to(progress, { value: 1, duration: 1, ease: 'none' })
        const resize = () => {
          cup.resize(frame.clientWidth, frame.clientHeight)
          staticEnd = false
          draw()
        }
        resize()
        const trigger = ScrollTrigger.create({
          trigger: frame,
          start: () => 'top top+=' + (document.querySelector('.masthead')?.clientHeight ?? 0),
          end: () => '+=' + Math.round(frame.clientHeight * 2.15 * .7),
          animation: timeline, scrub: true, pin: true, anticipatePin: 1, onRefresh: resize,
        })
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          if (visible) { staticEnd = false; draw() }
        })
        observer.observe(frame)
        const onLost = (event: Event) => {
          event.preventDefault()
          unavailable = true
          reset()
        }
        targetCanvas.addEventListener('webglcontextlost', onLost)
        cancel = () => {
          introScroll.current?.kill()
          introScroll.current = null
          targetCanvas.removeEventListener('webglcontextlost', onLost)
          observer.disconnect()
          trigger.kill(true)
          frame.removeAttribute('data-intro-complete')
          frame.removeAttribute('data-surfaced')
          timeline.kill()
          gsap.set([targetCanvas, still.current, composition.current, handoff.current, skip.current], { clearProps: 'all' })
          cup.dispose()
        }
        setActive(true)
        ScrollTrigger.refresh()
      } catch {
        reset()
      }
    }
    void update()
    query.addEventListener('change', update)
    return () => {
      request++
      query.removeEventListener('change', update)
      cancel()
    }
  }, [])

  function playIntro(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const story = document.getElementById('story')
    if (!story) return
    event.preventDefault()
    if (introScroll.current) return

    const finish = () => {
      introScroll.current = null
      story.focus({ preventScroll: true })
      history.replaceState(history.state, '', '#story')
    }

    if (!active) {
      story.scrollIntoView({ behavior: 'instant' })
      finish()
      return
    }

    const margin = parseFloat(getComputedStyle(story).scrollMarginTop) || 0
    const distance = story.getBoundingClientRect().top - margin
    introScroll.current = gsap.to(window, {
      scrollTo: {
        y: story,
        offsetY: margin,
        autoKill: true,
        onAutoKill: () => { introScroll.current = null },
      },
      duration: gsap.utils.clamp(.5, 2.6, distance / 800),
      ease: 'power1.inOut',
      onComplete: finish,
    })
  }

  return (
    <section className="hero paper" ref={hero} aria-labelledby="hero-title" data-motion={active ? 'three' : 'still'}>
      <div className="hero-name" ref={composition}><h1 id="hero-title">Sukoon <span className="hero-subtitle">the cafe</span></h1></div>
      <div className="hero-cup" ref={still}><Cup /></div>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="hero-handoff" ref={handoff} aria-hidden="true" />
      <a className="skip-intro" ref={skip} href="#story" onClick={playIntro}>Skip intro <span aria-hidden="true">↓</span></a>
    </section>
  )
}

