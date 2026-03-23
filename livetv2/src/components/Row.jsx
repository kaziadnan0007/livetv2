import React, { useRef, useState } from 'react'
import Card from './Card.jsx'

export default function Row({ category, channels, activeChannel, onSelect }) {
  const ref = useRef(null)
  const [left, setLeft] = useState(false)
  const [right, setRight] = useState(true)

  if (!channels || channels.length === 0) return null

  function scroll(dir) {
    if (!ref.current) return
    ref.current.scrollBy({ left: dir === 'r' ? 620 : -620, behavior: 'smooth' })
    setTimeout(() => {
      if (!ref.current) return
      setLeft(ref.current.scrollLeft > 10)
      setRight(ref.current.scrollLeft < ref.current.scrollWidth - ref.current.clientWidth - 10)
    }, 400)
  }

  return (
    <section className="mb-8 relative">
      {/* Header */}
      <div className="flex items-center justify-between px-6 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">{category.icon}</span>
          <h2 className="text-white text-xl font-bold tracking-wide">{category.label}</h2>
          <span className="text-white/30 text-sm">({channels.length})</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => scroll('l')}
            disabled={!left}
            className="w-8 h-8 rounded-full flex items-center justify-center text-lg transition-all"
            style={{ background: left ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)', color: left ? '#fff' : '#333' }}
          >‹</button>
          <button
            onClick={() => scroll('r')}
            disabled={!right}
            className="w-8 h-8 rounded-full flex items-center justify-center text-lg transition-all"
            style={{ background: right ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)', color: right ? '#fff' : '#333' }}
          >›</button>
        </div>
      </div>

      {/* Left fade */}
      {left && (
        <div className="absolute left-0 top-10 bottom-0 w-14 pointer-events-none z-10"
             style={{ background: 'linear-gradient(to right, #0a0a0a, transparent)' }} />
      )}
      {/* Right fade */}
      {right && (
        <div className="absolute right-0 top-10 bottom-0 w-14 pointer-events-none z-10"
             style={{ background: 'linear-gradient(to left, #0a0a0a, transparent)' }} />
      )}

      <div
        ref={ref}
        className="row-scroll px-6"
        onScroll={() => {
          if (!ref.current) return
          setLeft(ref.current.scrollLeft > 10)
          setRight(ref.current.scrollLeft < ref.current.scrollWidth - ref.current.clientWidth - 10)
        }}
      >
        {channels.map((ch, i) => (
          <Card
            key={ch.id || i}
            channel={ch}
            isActive={activeChannel?.id === ch.id}
            onClick={onSelect}
          />
        ))}
        <div style={{ minWidth: 16, flexShrink: 0 }} />
      </div>
    </section>
  )
}
