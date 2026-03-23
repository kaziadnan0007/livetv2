import React, { useState, useEffect, useRef } from 'react'
import Player from './components/Player.jsx'
import Row from './components/Row.jsx'
import { useChannels } from './hooks/useChannels.js'
import { CATEGORIES } from './utils/parseM3U.js'

// Loading screen
function LoadingScreen({ progress }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center"
         style={{ background: '#0a0a0a' }}>
      <div className="flex flex-col items-center gap-6">
        <div className="text-6xl">📺</div>
        <h1 className="font-display text-4xl tracking-widest text-white">
          LIVE<span style={{ color: '#e50914' }}>STREAM</span>
        </h1>
        <p className="text-white/40 text-sm">Loading channels…</p>
        <div className="w-56 h-1 rounded-full overflow-hidden" style={{ background: '#1a1a1a' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: progress + '%', background: 'linear-gradient(to right, #e50914, #f97316)' }}
          />
        </div>
        <p className="text-white/20 text-xs">{progress}%</p>
      </div>
    </div>
  )
}

// Toast
function Toast({ channel, show }) {
  if (!show || !channel) return null
  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl px-4 py-3"
      style={{
        background: 'rgba(26,26,26,0.95)',
        border: '1px solid rgba(255,255,255,0.15)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
        maxWidth: 280,
      }}
    >
      <div className="text-2xl">📺</div>
      <div>
        <p className="text-white/50 text-xs mb-0.5">Now watching</p>
        <p className="text-white text-sm font-semibold truncate">{channel.name}</p>
        <div className="live-badge mt-1 w-fit">
          <div className="w-1.5 h-1.5 rounded-full bg-white" />
          LIVE
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const { channels, loading, progress, refetch } = useChannels()
  const [current, setCurrent] = useState(null)
  const [showToast, setShowToast] = useState(false)
  const toastRef = useRef(null)
  const [scrolled, setScrolled] = useState(false)

  // Pick first available channel
  useEffect(() => {
    if (!channels || current) return
    for (const key of ['news', 'sports', 'entertainment', 'movies']) {
      const list = channels[key]
      if (list && list.length > 0) {
        setCurrent(list[0])
        return
      }
    }
  }, [channels, current])

  // Scroll header effect
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // Keyboard nav
  useEffect(() => {
    const fn = (e) => {
      if (!channels || !current) return
      const list = []
      CATEGORIES.forEach(c => { if (channels[c.id]) list.push(...channels[c.id]) })
      const idx = list.findIndex(ch => ch.id === current.id)
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        const next = list[(idx + 1) % list.length]
        if (next) selectChannel(next)
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        const prev = list[(idx - 1 + list.length) % list.length]
        if (prev) selectChannel(prev)
      }
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [channels, current])

  function selectChannel(ch) {
    if (!ch?.url) return
    setCurrent(ch)
    if (toastRef.current) clearTimeout(toastRef.current)
    setShowToast(true)
    toastRef.current = setTimeout(() => setShowToast(false), 3000)
    if (window.innerWidth < 768) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (loading) return <LoadingScreen progress={progress} />

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#fff' }}>

      {/* Header */}
      <header
        className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 h-14 transition-all duration-300"
        style={{ background: scrolled ? 'rgba(0,0,0,0.85)' : 'transparent', backdropFilter: scrolled ? 'blur(12px)' : 'none' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">📺</span>
          <span className="font-display text-xl tracking-widest text-white">
            LIVE<span style={{ color: '#e50914' }}>STREAM</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="live-badge">
            <div className="w-1.5 h-1.5 rounded-full bg-white pulse-glow" />
            LIVE
          </div>
          <button
            onClick={refetch}
            className="text-white/40 hover:text-white text-sm transition-colors px-3 py-1 rounded-lg"
            style={{ background: 'rgba(255,255,255,0.07)' }}
          >
            ↺ Refresh
          </button>
        </div>
      </header>

      {/* Hero player */}
      <div className="w-full" style={{ height: '80vh', minHeight: 380, maxHeight: 800 }}>
        <Player channel={current} />
      </div>

      {/* Stats bar */}
      <div className="mx-4 md:mx-8 -mt-5 relative z-10 mb-8">
        <div
          className="rounded-2xl px-5 py-4 grid grid-cols-2 md:grid-cols-4 gap-4"
          style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          {[
            { icon: '👥', label: 'Live Viewers', value: '2.4M' },
            { icon: '📡', label: 'Channels', value: Object.values(channels || {}).flat().length + '+' },
            { icon: '⚡', label: 'Quality', value: 'HD' },
            { icon: '🌍', label: 'Countries', value: '80+' },
          ].map(s => (
            <div key={s.label} className="flex items-center gap-2.5">
              <span className="text-xl">{s.icon}</span>
              <div>
                <p className="text-white font-bold text-base leading-none">{s.value}</p>
                <p className="text-white/40 text-xs mt-0.5">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Keyboard hint */}
      <div className="px-8 mb-6 flex items-center gap-2 text-white/20 text-xs">
        <span>⌨️</span>
        <span>Use</span>
        <kbd className="bg-white/10 border border-white/20 rounded px-1.5 py-0.5 font-mono text-xs">←</kbd>
        <kbd className="bg-white/10 border border-white/20 rounded px-1.5 py-0.5 font-mono text-xs">→</kbd>
        <span>to switch channels</span>
      </div>

      {/* Channel rows */}
      {channels && CATEGORIES.map(cat => (
        <Row
          key={cat.id}
          category={cat}
          channels={channels[cat.id] || []}
          activeChannel={current}
          onSelect={selectChannel}
        />
      ))}

      {/* Footer */}
      <footer className="mt-12 pb-8 px-8 border-t border-white/5 pt-6 text-center">
        <p className="text-white/20 text-xs">
          Streams from{' '}
          <a href="https://iptv-org.github.io" target="_blank" rel="noopener noreferrer"
             className="text-red-400/60 hover:text-red-400 transition-colors">
            iptv-org
          </a>
          {' '}— free-to-air public channels only
        </p>
      </footer>

      {/* Toast */}
      <Toast channel={current} show={showToast} />
    </div>
  )
}
