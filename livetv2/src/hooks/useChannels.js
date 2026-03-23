import { useState, useEffect } from 'react'
import { parseM3U, categorizeChannels, FALLBACK } from '../utils/parseM3U.js'

const CACHE_KEY = 'livetv_ch_v4'
const TTL = 1000 * 60 * 60 // 1 hour

function getCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const { data, ts } = JSON.parse(raw)
    if (Date.now() - ts > TTL) return null
    return data
  } catch { return null }
}

function setCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }))
  } catch {}
}

const SOURCES = [
  '/iptv-proxy/iptv/index.m3u',
  'https://iptv-org.github.io/iptv/index.m3u',
]

export function useChannels() {
  const [channels, setChannels] = useState(null)
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const cached = getCache()
      if (cached) {
        setChannels(cached)
        setLoading(false)
        return
      }

      setProgress(10)
      let categorized = null

      for (const src of SOURCES) {
        if (cancelled) return
        try {
          const res = await fetch(src, { signal: AbortSignal.timeout(12000) })
          if (!res.ok) continue
          setProgress(50)
          const text = await res.text()
          setProgress(75)
          const all = parseM3U(text)
          if (all.length > 0) {
            categorized = categorizeChannels(all)
            // Fill empty categories with fallbacks
            Object.keys(FALLBACK).forEach(k => {
              if (!categorized[k] || categorized[k].length === 0) {
                categorized[k] = FALLBACK[k]
              }
            })
            break
          }
        } catch (e) {
          console.warn('Fetch failed:', e.message)
        }
      }

      if (!categorized) categorized = FALLBACK

      setProgress(100)
      setCache(categorized)
      if (!cancelled) {
        setChannels(categorized)
        setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [])

  function refetch() {
    localStorage.removeItem(CACHE_KEY)
    setLoading(true)
    setProgress(0)
    setChannels(null)
  }

  return { channels, loading, progress, refetch }
}
