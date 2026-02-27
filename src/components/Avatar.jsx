import React, { useEffect, useState } from 'react'

/**
 * Animated SVG avatar — "Aria"
 *
 * States:
 *  idle    → gentle blinking every ~3s, slight float animation
 *  thinking → eyes look up-right, animated thought dots
 *  talking  → mouth opens/closes rapidly
 */
export default function Avatar({ state }) {
  const [blink, setBlink] = useState(false)
  const [mouthOpen, setMouthOpen] = useState(false)
  const [dotPhase, setDotPhase] = useState(0)

  // ── Blink (idle only) ──────────────────────────────────────────────────
  useEffect(() => {
    if (state !== 'idle') return
    const scheduleNextBlink = () => {
      const delay = 2500 + Math.random() * 2000
      return setTimeout(() => {
        setBlink(true)
        setTimeout(() => setBlink(false), 130)
        scheduleNextBlink()
      }, delay)
    }
    const t = scheduleNextBlink()
    return () => clearTimeout(t)
  }, [state])

  // ── Mouth animation (talking only) ────────────────────────────────────
  useEffect(() => {
    if (state !== 'talking') { setMouthOpen(false); return }
    const t = setInterval(() => setMouthOpen((o) => !o), 190)
    return () => clearInterval(t)
  }, [state])

  // ── Thought dots (thinking only) ──────────────────────────────────────
  useEffect(() => {
    if (state !== 'thinking') { setDotPhase(0); return }
    const t = setInterval(() => setDotPhase((p) => (p + 1) % 4), 350)
    return () => clearInterval(t)
  }, [state])

  // ── Derived eye / brow shapes per state ───────────────────────────────
  const eyesClosed = blink || state === 'thinking'
  const eyeUp = state === 'thinking' ? -5 : 0            // shift eyes up when thinking
  const pupilShift = state === 'thinking' ? { x: 3, y: -3 } : { x: 0, y: 0 }

  // Left brow path (varies by state)
  const browL =
    state === 'thinking'
      ? 'M 54 65 Q 63 59 72 63'   // raised inner
      : 'M 54 68 Q 63 63 72 67'

  // Right brow path
  const browR =
    state === 'thinking'
      ? 'M 88 63 Q 97 59 106 65'  // raised inner
      : 'M 88 67 Q 97 63 106 68'

  // Mouth shape
  const renderMouth = () => {
    if (state === 'talking' && mouthOpen) {
      // Open oval
      return <ellipse cx="80" cy="106" rx="11" ry="8" fill="#B04040" />
    }
    if (state === 'thinking') {
      // Slight frown / neutral line
      return (
        <path
          d="M 71 105 Q 80 101 89 105"
          stroke="#B04040"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
      )
    }
    // Idle / talking-closed: smile
    return (
      <path
        d="M 69 103 Q 80 113 91 103"
        stroke="#B04040"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
    )
  }

  return (
    <svg
      width="170"
      height="170"
      viewBox="0 0 160 160"
      className={`avatar-svg state-${state}`}
      style={{ display: 'block' }}
    >
      <defs>
        {/* Soft glow on head */}
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Skin gradient */}
        <radialGradient id="skinGrad" cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFE4CC" />
          <stop offset="100%" stopColor="#F5AA80" />
        </radialGradient>

        {/* Hair gradient */}
        <radialGradient id="hairGrad" cx="50%" cy="0%" r="70%">
          <stop offset="0%" stopColor="#6B4FA0" />
          <stop offset="100%" stopColor="#3B235F" />
        </radialGradient>

        {/* Body gradient */}
        <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7B6FD0" />
          <stop offset="100%" stopColor="#4A3FA0" />
        </linearGradient>

        {/* Eye shine */}
        <radialGradient id="irisGrad" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#5590E8" />
          <stop offset="100%" stopColor="#1A3A80" />
        </radialGradient>

        {/* Headphone gradient */}
        <linearGradient id="hpGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#9B8FE8" />
          <stop offset="100%" stopColor="#5040A0" />
        </linearGradient>
      </defs>

      {/* ── Body / torso ── */}
      <ellipse cx="80" cy="138" rx="30" ry="18" fill="url(#bodyGrad)" opacity="0.92" />
      {/* Shirt collar detail */}
      <path d="M 68 122 Q 80 128 92 122" stroke="#6B5FC0" strokeWidth="2" fill="none" />

      {/* ── Neck ── */}
      <rect x="73" y="112" width="14" height="14" rx="4" fill="url(#skinGrad)" />

      {/* ── Ears ── */}
      <ellipse cx="43" cy="91" rx="8" ry="10" fill="url(#skinGrad)" />
      <ellipse cx="43" cy="91" rx="5" ry="7" fill="#F5AA80" opacity="0.7" />
      <ellipse cx="117" cy="91" rx="8" ry="10" fill="url(#skinGrad)" />
      <ellipse cx="117" cy="91" rx="5" ry="7" fill="#F5AA80" opacity="0.7" />

      {/* ── Head ── */}
      <ellipse
        cx="80"
        cy="88"
        rx="37"
        ry="39"
        fill="url(#skinGrad)"
        filter="url(#glow)"
      />

      {/* ── Hair (back layer) ── */}
      <ellipse cx="80" cy="56" rx="37" ry="22" fill="url(#hairGrad)" />
      {/* Side hair */}
      <ellipse cx="49" cy="66" rx="13" ry="19" fill="url(#hairGrad)" />
      <ellipse cx="111" cy="66" rx="13" ry="19" fill="url(#hairGrad)" />
      {/* Hair top bump */}
      <ellipse cx="80" cy="48" rx="20" ry="12" fill="url(#hairGrad)" />

      {/* ── Headphones ── */}
      {/* Band over head */}
      <path
        d="M 44 80 Q 46 44 80 40 Q 114 44 116 80"
        stroke="url(#hpGrad)"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      {/* Left cup */}
      <ellipse cx="44" cy="82" rx="9" ry="11" fill="url(#hpGrad)" />
      <ellipse cx="44" cy="82" rx="5" ry="7" fill="#C8B8FF" opacity="0.4" />
      {/* Right cup */}
      <ellipse cx="116" cy="82" rx="9" ry="11" fill="url(#hpGrad)" />
      <ellipse cx="116" cy="82" rx="5" ry="7" fill="#C8B8FF" opacity="0.4" />

      {/* ── Eyebrows ── */}
      <path d={browL} stroke="#4B3070" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d={browR} stroke="#4B3070" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* ── Eyes ── */}
      {eyesClosed ? (
        /* Closed / blink lines */
        <>
          <path
            d={`M 55 ${80 + eyeUp} Q 63 ${75 + eyeUp} 71 ${80 + eyeUp}`}
            stroke="#4B3070"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={`M 89 ${80 + eyeUp} Q 97 ${75 + eyeUp} 105 ${80 + eyeUp}`}
            stroke="#4B3070"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
          {/* Cute little lashes when closed */}
          <line x1="57" y1={79 + eyeUp} x2="55" y2={76 + eyeUp} stroke="#4B3070" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="103" y1={79 + eyeUp} x2="105" y2={76 + eyeUp} stroke="#4B3070" strokeWidth="1.5" strokeLinecap="round" />
        </>
      ) : (
        /* Open eyes */
        <>
          {/* Left eye white */}
          <ellipse cx={63 + pupilShift.x} cy={80 + eyeUp} rx="10" ry="11" fill="white" />
          {/* Left iris */}
          <ellipse
            cx={63 + pupilShift.x}
            cy={80 + eyeUp + pupilShift.y}
            rx="7"
            ry="8"
            fill="url(#irisGrad)"
          />
          {/* Left pupil */}
          <ellipse
            cx={63 + pupilShift.x}
            cy={80 + eyeUp + pupilShift.y}
            rx="3.5"
            ry="4"
            fill="#0D1A40"
          />
          {/* Left shine */}
          <ellipse cx={65 + pupilShift.x} cy={77 + eyeUp + pupilShift.y} rx="2" ry="2.2" fill="white" opacity="0.85" />

          {/* Right eye white */}
          <ellipse cx={97 - pupilShift.x} cy={80 + eyeUp} rx="10" ry="11" fill="white" />
          {/* Right iris */}
          <ellipse
            cx={97 - pupilShift.x}
            cy={80 + eyeUp + pupilShift.y}
            rx="7"
            ry="8"
            fill="url(#irisGrad)"
          />
          {/* Right pupil */}
          <ellipse
            cx={97 - pupilShift.x}
            cy={80 + eyeUp + pupilShift.y}
            rx="3.5"
            ry="4"
            fill="#0D1A40"
          />
          {/* Right shine */}
          <ellipse cx={99 - pupilShift.x} cy={77 + eyeUp + pupilShift.y} rx="2" ry="2.2" fill="white" opacity="0.85" />

          {/* Eyelashes (top) */}
          <path d="M 54 73 Q 63 68 72 73" stroke="#3B2060" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M 88 73 Q 97 68 106 73" stroke="#3B2060" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </>
      )}

      {/* ── Nose ── */}
      <ellipse cx="80" cy="95" rx="4" ry="3" fill="#E89070" opacity="0.55" />

      {/* ── Mouth ── */}
      {renderMouth()}

      {/* ── Cheek blush ── */}
      <ellipse cx="55" cy="98" rx="9" ry="6" fill="#FFB3A0" opacity="0.35" />
      <ellipse cx="105" cy="98" rx="9" ry="6" fill="#FFB3A0" opacity="0.35" />

      {/* ── Thinking dots (state: thinking) ── */}
      {state === 'thinking' && (
        <g>
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={105 + i * 10}
              cy={58 - i * 5}
              r={4 - i * 0.8}
              fill="#9B8FE8"
              opacity={dotPhase === i || dotPhase === 3 ? 1 : 0.3}
            />
          ))}
        </g>
      )}

      {/* ── Talking sparkles (state: talking) ── */}
      {state === 'talking' && mouthOpen && (
        <g opacity="0.7">
          <circle cx="105" cy="65" r="2.5" fill="#FFD700" />
          <circle cx="112" cy="72" r="1.8" fill="#FFD700" />
          <circle cx="110" cy="58" r="1.5" fill="#FFD700" />
        </g>
      )}
    </svg>
  )
}
