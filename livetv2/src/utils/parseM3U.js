export function parseM3U(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean)
  const channels = []
  let current = null

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    if (line.startsWith('#EXTINF:')) {
      const nameMatch = line.match(/,(.+)$/)
      const logoMatch = line.match(/tvg-logo="([^"]*)"/)
      const groupMatch = line.match(/group-title="([^"]*)"/)

      current = {
        id: 'ch_' + i,
        name: nameMatch ? nameMatch[1].trim() : 'Unknown',
        logo: logoMatch ? logoMatch[1].trim() : '',
        group: groupMatch ? groupMatch[1].trim() : 'General',
        viewers: Math.floor(Math.random() * 40000) + 2000,
        url: '',
      }
    } else if (current && line.startsWith('http')) {
      current.url = line
      channels.push({ ...current })
      current = null
    }
  }
  return channels
}

export const CATEGORIES = [
  {
    id: 'sports',
    label: 'Sports',
    icon: '⚽',
    keywords: ['sport','sports','football','soccer','basketball','tennis',
      'cricket','golf','boxing','racing','nfl','nba','espn','bein'],
  },
  {
    id: 'news',
    label: 'News',
    icon: '📰',
    keywords: ['news','cnn','bbc','fox','msnbc','al jazeera','bloomberg',
      'cnbc','euronews','france 24','dw','nhk','arirang'],
  },
  {
    id: 'movies',
    label: 'Movies',
    icon: '🎬',
    keywords: ['movie','movies','film','cinema','hbo','showtime','starz',
      'action','horror','comedy','thriller','drama'],
  },
  {
    id: 'entertainment',
    label: 'Entertainment',
    icon: '🎭',
    keywords: ['entertainment','mtv','music','kids','anime','cartoon',
      'cooking','travel','discovery','history','lifestyle'],
  },
]

export function categorizeChannels(all) {
  const result = { sports: [], news: [], movies: [], entertainment: [] }

  all.forEach(ch => {
    const g = (ch.group || '').toLowerCase()
    const n = (ch.name || '').toLowerCase()
    let placed = false

    for (const cat of CATEGORIES) {
      if (cat.keywords.some(kw => g.includes(kw) || n.includes(kw))) {
        if (result[cat.id].length < 50) {
          result[cat.id].push(ch)
          placed = true
          break
        }
      }
    }
    if (!placed && result.entertainment.length < 50) {
      result.entertainment.push(ch)
    }
  })

  return result
}

export function formatViewers(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return String(n)
}

export function getFallbackImg(group) {
  const g = (group || '').toLowerCase()
  if (g.includes('sport')) return 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=300&h=180&fit=crop&auto=format'
  if (g.includes('news')) return 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=300&h=180&fit=crop&auto=format'
  if (g.includes('movie') || g.includes('film')) return 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=300&h=180&fit=crop&auto=format'
  return 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=300&h=180&fit=crop&auto=format'
}

// Reliable fallback streams
export const FALLBACK = {
  sports: [
    { id: 'f1', name: 'NASA TV', group: 'Sports', logo: '', viewers: 22000, url: 'https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8' },
    { id: 'f2', name: 'CBS News Live', group: 'Sports', logo: '', viewers: 48000, url: 'https://cbsn-us.cbsnstream.cbsnews.com/out/v1/55a8648a47044fada5e8cde25c26fa1f/master.m3u8' },
  ],
  news: [
    { id: 'f3', name: 'NASA TV HD', group: 'News', logo: '', viewers: 31000, url: 'https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8' },
    { id: 'f4', name: 'CBS News', group: 'News', logo: '', viewers: 55000, url: 'https://cbsn-us.cbsnstream.cbsnews.com/out/v1/55a8648a47044fada5e8cde25c26fa1f/master.m3u8' },
  ],
  movies: [
    { id: 'f5', name: 'NASA Public', group: 'Movies', logo: '', viewers: 12000, url: 'https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8' },
  ],
  entertainment: [
    { id: 'f6', name: 'NASA Live', group: 'Entertainment', logo: '', viewers: 19000, url: 'https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8' },
    { id: 'f7', name: 'CBS Stream', group: 'Entertainment', logo: '', viewers: 37000, url: 'https://cbsn-us.cbsnstream.cbsnews.com/out/v1/55a8648a47044fada5e8cde25c26fa1f/master.m3u8' },
  ],
}
