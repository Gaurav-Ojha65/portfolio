import { useEffect, useRef, useState } from 'react'

const statement = [
  'Trained',
  'on',
  'real',
  'data,',
  'checked',
  'at',
  'the',
  'boundary,',
  'and',
  'shipped',
  'across',
  'cloud',
  'infrastructure.',
]

export default function TaglineReveal() {
  const section = useRef<HTMLElement>(null)
  const [lit, setLit] = useState(() =>
    typeof window !== 'undefined' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
      ? statement.length
      : 3,
  )

  useEffect(() => {
    const el = section.current
    if (!el) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches) {
      setLit(statement.length)
      return
    }
    let visible = false
    let raf = 0

    const update = () => {
      raf = 0
      if (!visible || reduced.matches) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 800
      const start = vh * 0.88
      const end = vh * 0.28
      const ratio = Math.max(0, Math.min(1, (start - rect.top) / (start - end)))
      const next = Math.max(
        2,
        Math.min(statement.length, Math.round(ratio * statement.length)),
      )
      setLit((current) => (current === next ? current : next))
    }

    const schedule = () => {
      if (!raf && visible) raf = requestAnimationFrame(update)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting
        if (visible) schedule()
      },
      { rootMargin: '80px 0px' },
    )
    observer.observe(el)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const onMotion = () => {
      if (reduced.matches) setLit(statement.length)
      else schedule()
    }
    reduced.addEventListener('change', onMotion)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', onMotion)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section
      className="tagline-reveal"
      ref={section}
      aria-label="Engineering principle"
    >
      <div className="wrap tagline-inner">
        <span className="tagline-kicker">00 // ENGINEERING PRINCIPLE</span>
        <p className="tagline-words">
          {statement.map((word, index) => (
            <span
              key={index}
              className={'tagline-word' + (index < lit ? ' is-lit' : '')}
            >
              {word}{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
