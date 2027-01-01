// >>> fileTransfer:begin — replaced upstream pizza illustration with colorful
// bidirectional file-transfer artwork (see custom/upstream-original/Spinner.tsx)
import React, { JSX } from 'react'
import { useRotatingSpinner } from '../hooks/useRotatingSpinner'

function TransferArt({
  direction,
  isRotating,
}: {
  direction: 'up' | 'down'
  isRotating?: boolean
}): JSX.Element {
  const incomingActive = direction === 'down'
  const outgoingActive = direction === 'up'

  return (
    <svg
      width="300"
      height="300"
      viewBox="0 0 577 576"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={direction === 'up' ? 'Bidirectional file transfer, uploading' : 'Bidirectional file transfer, downloading'}
    >
      <defs>
        <linearGradient id="ft-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF7E6" />
          <stop offset="100%" stopColor="#FBE0B0" />
        </linearGradient>
        <linearGradient id="ft-folder" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD964" />
          <stop offset="100%" stopColor="#F4A63A" />
        </linearGradient>
        <linearGradient id="ft-tab" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EE6A3B" />
          <stop offset="100%" stopColor="#C84124" />
        </linearGradient>
        <linearGradient id="ft-tray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DC7C3F" />
          <stop offset="100%" stopColor="#A9652E" />
        </linearGradient>
        <linearGradient id="ft-incoming" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#E4572E" />
          <stop offset="100%" stopColor="#F29B3C" />
        </linearGradient>
        <linearGradient id="ft-outgoing" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4E9A51" />
          <stop offset="100%" stopColor="#84C254" />
        </linearGradient>

        <g id="ft-device">
          <rect x="34" y="46" width="250" height="250" rx="34" fill="#521E11" opacity="0.08" />
          <rect x="88" y="16" width="140" height="44" rx="10" fill="url(#ft-tab)" stroke="#521E11" strokeWidth="7" />
          <path
            d="M16 298 H290 C287 324 256 338 153 338 C50 338 19 324 16 298 Z"
            fill="url(#ft-tray)"
            stroke="#521E11"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <rect x="28" y="38" width="250" height="250" rx="34" fill="url(#ft-body)" stroke="#521E11" strokeWidth="8" />
          <path
            d="M60 68 H142 L158 86 H250 Q258 86 258 94 V238 Q258 246 250 246 H60 Q52 246 52 238 V76 Q52 68 60 68 Z"
            fill="url(#ft-folder)"
            stroke="#521E11"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <path d="M64 104 H248" stroke="#FFF3C4" strokeOpacity="0.65" strokeWidth="4" strokeLinecap="round" />
          <path d="M70 268 H236" stroke="#5FA35B" strokeWidth="10" strokeLinecap="round" />
          <circle cx="248" cy="60" r="4.5" fill="#E4572E" />
        </g>
      </defs>

      <use href="#ft-device" />
      <use href="#ft-device" transform="translate(282 218)" />

      <g
        opacity={incomingActive ? 1 : 0.42}
        style={{ transition: 'opacity 250ms ease' }}
      >
        <path
          d="M430 186 V92 Q430 58 396 58 H328"
          stroke="url(#ft-incoming)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M352 34 L322 58 L352 82"
          stroke="url(#ft-incoming)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <g
        opacity={outgoingActive ? 1 : 0.42}
        style={{ transition: 'opacity 250ms ease' }}
      >
        <path
          d="M148 388 V494 Q148 524 178 524 H262"
          stroke="url(#ft-outgoing)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M238 500 L268 524 L238 548"
          stroke="url(#ft-outgoing)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {isRotating && (
        <circle
          cx="288"
          cy="288"
          r="16"
          stroke="#521E11"
          strokeOpacity="0.35"
          strokeWidth="3"
          strokeDasharray="6 8"
          className="animate-spin-slow"
          style={{ transformOrigin: '288px 288px' }}
        />
      )}
    </svg>
  )
}

export default function Spinner({
  direction,
}: {
  direction: 'up' | 'down'
}): JSX.Element {
  const isRotating = useRotatingSpinner()
  return (
    <div className="relative w-[300px] h-[300px]">
      <TransferArt direction={direction} isRotating={isRotating} />
    </div>
  )
}
// <<< fileTransfer:end
