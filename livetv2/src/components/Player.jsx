import React, { useRef, useEffect, useState } from 'react'

export default function Player({ channel }) {
  const videoRef = useRef(null)
  const playerRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | loading | playing | error

  // Init player once
  useEffect(() => {
    let player = null

    async function init() {
      if (!videoRef.current) return
      const vjs = (await import('video.js')).default
      await import('@videojs/http-streaming')

      player = vjs(videoRef.current, {
        controls: true,
        autoplay: true,
        muted: true,
        preload: 'auto',
        liveui: true,
        fluid: false,
        html5: {
          vhs: {
            overrideNative: true,
            enableLowInitialPlaylist: true,
          },
          nativeVideoTracks: false,
          nativeAudioTracks: false,
          nativeTextTracks: false,
        },
      })

      playerRef.current = player
      player.on('loadstart', () => setStatus('loading'))
      player.on('playing', () => setStatus('playing'))
      player.on('waiting', () => setStatus('loading'))
      player.on('error', () => setStatus('error'))
    }

    init()

    return () => {
      if (playerRef.current) {
        try { playerRef.current.dispose() } catch {}
        playerRef.current = null
      }
    }
  }, [])

  // Load new source when channel changes
  useEffect(() => {
    if (!playerRef.current || !channel?.url) return
    try {
      playerRef.current.src({ src: channel.url, type: 'application/x-mpegURL' })
      playerRef.current.load()
      playerRef.current.play().catch(() => {})
      setStatus('loading')
    } catch {}
  }, [channel?.url])

  return (
    <div className="relative w-full h-full bg-black">
      <video
        ref={videoRef}
        className="video-js vjs-big-play-centered w-full h-full"
        playsInline
      />

      {/* Loading overlay */}
      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-2 border-red-500 border-t-transparent rounded-full spin" />
            <span className="text-white/60 text-sm">Connecting…</span>
          </div>
        </div>
      )}

      {/* Error overlay */}
      {status === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 pointer-events-none">
          <div className="text-center">
            <div className="text-4xl mb-3">📡</div>
            <p className="text-white font-semibold">Stream Unavailable</p>
            <p className="text-white/40 text-sm mt-1">Select another channel below</p>
          </div>
        </div>
      )}

      {/* Top gradient */}
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />

      {/* Bottom gradient + info */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/90 to-transparent pointer-events-none" />

      {channel && (
        <div className="absolute bottom-16 left-5 pointer-events-none">
          <div className="live-badge mb-2 w-fit">
            <div className="w-2 h-2 rounded-full bg-white pulse-glow" />
            LIVE
          </div>
          <h2 className="text-white text-2xl font-display tracking-wide drop-shadow-lg">
            {channel.name}
          </h2>
          <p className="text-white/50 text-sm mt-1">{channel.group}</p>
        </div>
      )}
    </div>
  )
}
