'use client'

import { useEffect, useRef, useState } from 'react'

const EMOJIS = [
  '🍺', '🍻', '🥃', '🍷', '🍸', '🍹', '🥂', '🍾',
  '🤪', '😵', '🤯', '🥴', '🤬', '😎', '🤠', '😈',
  '💃', '🕺', '🪩', '🎉', '🎊', '🎭', '🎸', '🎤',
  '🤦', '🤷', '💩', '👻', '💀', '☠️', '👽', '🤖',
  '💸', '💰', '💳', '🏦', '🛍️', '🛒', '📦', '🎁',
  '🍕', '🍔', '🌮', '🌭', '🥙', '🍟', '🍗', '🍖',
  '⚽', '🏀', '🎯', '🎳', '🎮', '🎲', '🃏', '🀄',
  '🔥', '💥', '✨', '💫', '⭐', '🌟', '⚡', '☄️',
  '😂', '🤣', '😭', '🥲', '😤', '😱', '🫠', '🫡',
]

interface FloatingEmoji {
  id: number
  emoji: string
  x: number
  y: number
  size: number
  duration: number
  delay: number
  opacity: number
  rotation: number
}

function getEmojiStyle(emoji: FloatingEmoji) {
  return {
    left: `${emoji.x}%`,
    top: `${emoji.y}%`,
    fontSize: `${emoji.size}rem`,
    opacity: emoji.opacity,
    transform: `rotate(${emoji.rotation}deg)`,
    animation: `floatUp ${emoji.duration}s linear ${emoji.delay}s infinite`,
    '--emoji-opacity': emoji.opacity,
    textShadow: '0 2px 8px rgba(0,0,0,0.05)',
    filter: 'drop-shadow(0 2px 4px rgba(99,102,241,0.05))',
    pointerEvents: 'none',
  } as const
}

// Inject CSS animation once at module level
if (typeof window !== 'undefined') {
  const styleId = 'themed-background-animations'
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style')
    style.id = styleId
    style.textContent = `
      @keyframes floatUp {
        0% {
          transform: translateY(0);
          opacity: var(--emoji-opacity, 0.05);
        }
        10% {
          opacity: var(--emoji-opacity, 0.05);
        }
        90% {
          opacity: var(--emoji-opacity, 0.05);
        }
        100% {
          transform: translateY(-130vh) rotate(180deg);
          opacity: 0;
        }
      }
    `
    document.head.appendChild(style)
  }
}

export function ThemedBackground({ className = '', intensity = 'medium' }: { className?: string; intensity?: 'low' | 'medium' | 'high' }) {
  const [emojis, setEmojis] = useState<FloatingEmoji[]>([])
  const countRef = useRef({
    low: 12,
    medium: 20,
    high: 30,
  }[intensity])

  useEffect(() => {
    const generateEmojis = () => {
      const newEmojis: FloatingEmoji[] = []
      for (let i = 0; i < countRef.current; i++) {
        newEmojis.push({
          id: Date.now() + i + Math.random(),
          emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
          x: Math.random() * 100,
          y: 100 + Math.random() * 20,
          size: 1.5 + Math.random() * 2.5,
          duration: 15 + Math.random() * 25,
          delay: Math.random() * 5,
          opacity: 0.03 + Math.random() * 0.08,
          rotation: Math.random() * 360,
        })
      }
      setEmojis(newEmojis)
    }

    generateEmojis()
    const interval = setInterval(generateEmojis, 30000)
    return () => clearInterval(interval)
  }, [intensity])

  return (
    <div
      className={`fixed inset-0 overflow-hidden pointer-events-none z-0 ${className}`}
      aria-hidden="true"
      style={{ zIndex: 0 }}
    >
      {/* Subtle pattern overlay - very subtle */}
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%236366f1' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 36v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 6V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        backgroundSize: '60px 60px',
      }} />

      {/* Floating emojis */}
      {emojis.map((emoji) => (
        <span
          key={emoji.id}
          className="absolute select-none"
          style={getEmojiStyle(emoji)}
        >
          {emoji.emoji}
        </span>
      ))}
    </div>
  )
}

/* Simpler version for pages that need less distraction */
export function SubtleBackground({ className = '' }: { className?: string }) {
  return (
    <div className={`fixed inset-0 overflow-hidden pointer-events-none z-0 ${className}`} aria-hidden="true" style={{ zIndex: 0 }}>
      {/* Very subtle pattern */}
      <div className="absolute inset-0 opacity-[0.015]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%236366f1' fill-opacity='0.1'%3E%3Cpath d='M20 0L0 20 20 40 40 20 20 0zM0 20L20 0 40 20 20 40 0 20z'/%3E%3C/g%3E%3C/svg%3E")`,
        backgroundSize: '40px 40px',
      }} />
      {/* A few static decorative emojis in corners - very subtle */}
      <span className="absolute top-4 left-4 text-3xl opacity-[0.03] rotate-12 pointer-events-none">🍻</span>
      <span className="absolute top-4 right-4 text-3xl opacity-[0.03] -rotate-12 pointer-events-none">🎉</span>
      <span className="absolute bottom-4 left-4 text-3xl opacity-[0.03] rotate-6 pointer-events-none">🥃</span>
      <span className="absolute bottom-4 right-4 text-3xl opacity-[0.03] -rotate-6 pointer-events-none">🪩</span>
    </div>
  )
}