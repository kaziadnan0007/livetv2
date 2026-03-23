import React, { useState } from 'react'
import { formatViewers, getFallbackImg } from '../utils/parseM3U.js'

export default function Card({ channel, isActive, onClick }) {
  const [imgErr, setImgErr] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const src = (!channel.logo || imgErr) ? getFallbackImg(channel.group) : channel.logo

  return (
    <div
      className="channel-card cursor-pointer"
      style={{ width: 200, minWidth: 200 }}
      onClick={() => onClick(channel)}
    >
      <div
        className="relative rounded-xl overflow-hidden transition-all duration-200 hover:scale-105 hover:-translate-y-1"
        style={{
          height: 120,
          border: isActive ? '2px solid #e50914' : '1px solid rgba(255,255,255,0.1)',
          boxShadow: isActive
            ? '0 0 20px rgba(229,9,20,0.5)'
            : 'none',
        }}
      >
        {/* Skeleton */}
        {!loaded && <div className="absolute inset-0 skeleton" />}

        {/* Thumbnail */}
        <img
          src={src}
          alt={channel.name}
          className="w-full h-full object-cover"
          style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.3s' }}
          onError={() => setImgErr(true)}
          onLoad={() => setLoaded(true)}
          loading="lazy"
        />

        {/* Gradient */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.1) 60%, transparent 100%)' }} />

        {/* Live badge */}
        <div className="absolute top-2 right-2">
          <div className="live-badge pulse-glow">
            <div className="w-1.5 h-1.5 rounded-full bg-white" />
            LIVE
          </div>
        </div>

        {/* Active indicator */}
        {isActive && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-white text-xs font-bold"
               style={{ background: 'rgba(229,9,20,0.9)' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-white" style={{ animation: 'pulse 1s infinite' }} />
            NOW
          </div>
        )}

        {/* Channel name */}
        <div className="absolute bottom-0 left-0 right-0 p-2.5">
          <p className="text-white text-xs font-semibold truncate">{channel.name}</p>
          <p className="text-white/40 text-xs mt-0.5">👁 {formatViewers(channel.viewers)}</p>
        </div>
      </div>
    </div>
  )
}
