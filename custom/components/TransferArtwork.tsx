// >>> fileTransfer:begin — shared artwork: pizza-style tech pattern + bold white reference line art
// Single source of truth for both the header wordmark and the homepage illustration.
import React, { useId, JSX } from 'react'

export default function TransferArtwork({
  direction,
  isRotating = false,
}: {
  direction?: 'up' | 'down'
  isRotating?: boolean
}): JSX.Element {
  const rawId = useId()
  const uid = `ft${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const incomingActive = direction === 'down'
  const outgoingActive = direction === 'up'

  return (
    <>
      <defs>
    <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#F5A27F"/>
      <stop offset="55%" stopColor="#F3C553"/>
      <stop offset="100%" stopColor="#E84827"/>
    </linearGradient>
    <clipPath id={`${uid}-clip`}><rect x="0" y="0" width="256" height="256" rx="58"/></clipPath>
  </defs>
  <g clipPath={`url(#${uid}-clip)`}>
    <rect width="256" height="256" fill={`url(#${uid}-bg)`}/>
    <circle cx="224" cy="30" r="64" fill="#F5DA70" opacity="0.55"/>
    <circle cx="24" cy="232" r="68" fill="#4BB74C" opacity="0.35"/>
    <circle cx="32" cy="26" r="36" fill="#C72828" opacity="0.28"/>
    
    <g transform="translate(0.0 -0.9) rotate(24) scale(0.65) translate(-20 -20)" opacity="0.78"><path d="M 9 4 H 25 L 32 11 V 36 H 9 Z" fill="#FFF3C4" opacity="0.92"/>
        <path d="M 25 4 V 11 H 32" fill="#C72828" opacity="0.55"/>
        <path d="M 13 18 H 28 M 13 24 H 28 M 13 30 H 23" stroke="#C72828" strokeWidth="2.4" strokeLinecap="round" opacity="0.7"/></g>
    <g transform="translate(43.7 -8.6) rotate(8) scale(0.55) translate(-20 -20)" opacity="0.74"><path d="M 6 15 Q 20 4 34 15 M 10 21 Q 20 12 30 21 M 14 27 Q 20 22 26 27"
              stroke="#3F6B29" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85"/>
        <circle cx="20" cy="32" r="2.4" fill="#3F6B29" opacity="0.85"/></g>
    <g transform="translate(81.1 2.7) rotate(0) scale(0.58) translate(-20 -20)" opacity="0.66"><path d="M 14 12 L 6 20 L 14 28 M 26 12 L 34 20 L 26 28" stroke="#3F6B29"
              strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9"/></g>
    <g transform="translate(133.3 1.8) rotate(24) scale(0.72) translate(-20 -20)" opacity="0.8"><rect x="5" y="8" width="30" height="24" rx="3" fill="#C72828" opacity="0.8"/>
        <rect x="12" y="8" width="16" height="10" fill="#FFF3C4" opacity="0.85"/>
        <rect x="24" y="11" width="3" height="4" fill="#C72828"/>
        <rect x="10" y="23" width="20" height="6" fill="#FFF3C4" opacity="0.75"/></g>
    <g transform="translate(170.1 -0.1) rotate(-24) scale(0.52) translate(-20 -20)" opacity="0.75"><path d="M 9 4 H 25 L 32 11 V 36 H 9 Z" fill="#FFF3C4" opacity="0.92"/>
        <path d="M 25 4 V 11 H 32" fill="#C72828" opacity="0.55"/>
        <path d="M 13 18 H 28 M 13 24 H 28 M 13 30 H 23" stroke="#C72828" strokeWidth="2.4" strokeLinecap="round" opacity="0.7"/></g>
    <g transform="translate(206.6 -6.1) rotate(14) scale(0.75) translate(-20 -20)" opacity="0.78"><rect x="9" y="19" width="22" height="16" rx="4" fill="#C72828" opacity="0.82"/>
        <path d="M 14 19 V 14 Q 14 8 20 8 Q 26 8 26 14 V 19" stroke="#9A7451" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <circle cx="20" cy="27" r="2.5" fill="#FFF3C4"/></g>
    <g transform="translate(252.1 -1.2) rotate(-24) scale(0.67) translate(-20 -20)" opacity="0.76"><path d="M 5 20 L 35 7 L 26 34 L 19 25 Z" fill="#3F6B29" opacity="0.85"/>
        <path d="M 19 25 L 35 7" stroke="#FFF3C4" strokeWidth="2" opacity="0.75"/></g>
    <g transform="translate(-2.0 41.7) rotate(14) scale(0.64) translate(-20 -20)" opacity="0.76"><rect x="8" y="8" width="24" height="17" rx="2.5" fill="#C72828" opacity="0.78"/>
        <rect x="11" y="11" width="18" height="11" rx="1" fill="#FFF3C4" opacity="0.8"/>
        <path d="M 4 29 H 36 L 33 33 H 7 Z" fill="#9A7451" opacity="0.9"/></g>
    <g transform="translate(45.0 30.9) rotate(0) scale(0.6) translate(-20 -20)" opacity="0.74"><path d="M 5 12 H 16 L 19 16 H 35 V 33 H 5 Z" fill="#3F6B29" opacity="0.82"/>
        <path d="M 5 12 H 16 L 19 16 H 35" stroke="#FFF3C4" strokeWidth="2" strokeLinejoin="round" opacity="0.7"/></g>
    <g transform="translate(77.4 30.3) rotate(-14) scale(0.57) translate(-20 -20)" opacity="0.85"><path d="M 5 12 H 16 L 19 16 H 35 V 33 H 5 Z" fill="#3F6B29" opacity="0.82"/>
        <path d="M 5 12 H 16 L 19 16 H 35" stroke="#FFF3C4" strokeWidth="2" strokeLinejoin="round" opacity="0.7"/></g>
    <g transform="translate(130.8 38.8) rotate(-14) scale(0.75) translate(-20 -20)" opacity="0.74"><path d="M 10 29 Q 4 29 4 23 Q 4 18 9 17 Q 10 10 18 10 Q 24 10 26 15 Q 33 15 33 22 Q 33 29 27 29 Z"
              fill="#FFF3C4" opacity="0.85"/></g>
    <g transform="translate(178.5 44.9) rotate(-14) scale(0.67) translate(-20 -20)" opacity="0.8"><path d="M 5 20 L 35 7 L 26 34 L 19 25 Z" fill="#3F6B29" opacity="0.85"/>
        <path d="M 19 25 L 35 7" stroke="#FFF3C4" strokeWidth="2" opacity="0.75"/></g>
    <g transform="translate(214.9 39.1) rotate(-14) scale(0.58) translate(-20 -20)" opacity="0.67"><rect x="5" y="8" width="30" height="24" rx="3" fill="#C72828" opacity="0.8"/>
        <rect x="12" y="8" width="16" height="10" fill="#FFF3C4" opacity="0.85"/>
        <rect x="24" y="11" width="3" height="4" fill="#C72828"/>
        <rect x="10" y="23" width="20" height="6" fill="#FFF3C4" opacity="0.75"/></g>
    <g transform="translate(255.8 38.3) rotate(8) scale(0.71) translate(-20 -20)" opacity="0.67"><path d="M 5 12 H 16 L 19 16 H 35 V 33 H 5 Z" fill="#3F6B29" opacity="0.82"/>
        <path d="M 5 12 H 16 L 19 16 H 35" stroke="#FFF3C4" strokeWidth="2" strokeLinejoin="round" opacity="0.7"/></g>
    <g transform="translate(-1.7 87.6) rotate(0) scale(0.61) translate(-20 -20)" opacity="0.75"><path d="M 10 29 Q 4 29 4 23 Q 4 18 9 17 Q 10 10 18 10 Q 24 10 26 15 Q 33 15 33 22 Q 33 29 27 29 Z"
              fill="#FFF3C4" opacity="0.85"/></g>
    <g transform="translate(30.7 74.6) rotate(-24) scale(0.7) translate(-20 -20)" opacity="0.74"><rect x="9" y="19" width="22" height="16" rx="4" fill="#C72828" opacity="0.82"/>
        <path d="M 14 19 V 14 Q 14 8 20 8 Q 26 8 26 14 V 19" stroke="#9A7451" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <circle cx="20" cy="27" r="2.5" fill="#FFF3C4"/></g>
    <g transform="translate(84.1 80.8) rotate(14) scale(0.64) translate(-20 -20)" opacity="0.73"><path d="M 23 4 L 11 22 H 19 L 16 36 L 30 17 H 22 Z" fill="#E84827" opacity="0.9"
              stroke="#FFF3C4" strokeWidth="1.5" strokeLinejoin="round"/></g>
    <g transform="translate(125.4 89.7) rotate(24) scale(0.64) translate(-20 -20)" opacity="0.66"><rect x="5" y="8" width="30" height="24" rx="3" fill="#C72828" opacity="0.8"/>
        <rect x="12" y="8" width="16" height="10" fill="#FFF3C4" opacity="0.85"/>
        <rect x="24" y="11" width="3" height="4" fill="#C72828"/>
        <rect x="10" y="23" width="20" height="6" fill="#FFF3C4" opacity="0.75"/></g>
    <g transform="translate(175.9 90.2) rotate(-8) scale(0.59) translate(-20 -20)" opacity="0.82"><path d="M 5 12 H 16 L 19 16 H 35 V 33 H 5 Z" fill="#3F6B29" opacity="0.82"/>
        <path d="M 5 12 H 16 L 19 16 H 35" stroke="#FFF3C4" strokeWidth="2" strokeLinejoin="round" opacity="0.7"/></g>
    <g transform="translate(215.9 81.8) rotate(-8) scale(0.76) translate(-20 -20)" opacity="0.79"><path d="M 6 15 Q 20 4 34 15 M 10 21 Q 20 12 30 21 M 14 27 Q 20 22 26 27"
              stroke="#3F6B29" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85"/>
        <circle cx="20" cy="32" r="2.4" fill="#3F6B29" opacity="0.85"/></g>
    <g transform="translate(263.6 84.0) rotate(8) scale(0.56) translate(-20 -20)" opacity="0.82"><path d="M 20 4 L 23 17 L 36 20 L 23 23 L 20 36 L 17 23 L 4 20 L 17 17 Z"
              fill="#FFF3C4" opacity="0.9"/></g>
    <g transform="translate(-6.6 132.0) rotate(-24) scale(0.67) translate(-20 -20)" opacity="0.68"><path d="M 14 12 L 6 20 L 14 28 M 26 12 L 34 20 L 26 28" stroke="#3F6B29"
              strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9"/></g>
    <g transform="translate(30.1 119.3) rotate(0) scale(0.64) translate(-20 -20)" opacity="0.69"><rect x="10" y="10" width="20" height="20" rx="3" fill="#C72828" opacity="0.78"/>
        <rect x="15" y="15" width="10" height="10" rx="1.5" fill="#FFF3C4" opacity="0.85"/>
        <path d="M 14 5 V 10 M 20 5 V 10 M 26 5 V 10 M 14 30 V 35 M 20 30 V 35 M 26 30 V 35
                 M 5 14 H 10 M 5 20 H 10 M 5 26 H 10 M 30 14 H 35 M 30 20 H 35 M 30 26 H 35"
              stroke="#9A7451" strokeWidth="2.2" strokeLinecap="round"/></g>
    <g transform="translate(74.4 133.1) rotate(14) scale(0.69) translate(-20 -20)" opacity="0.76"><rect x="10" y="10" width="20" height="20" rx="3" fill="#C72828" opacity="0.78"/>
        <rect x="15" y="15" width="10" height="10" rx="1.5" fill="#FFF3C4" opacity="0.85"/>
        <path d="M 14 5 V 10 M 20 5 V 10 M 26 5 V 10 M 14 30 V 35 M 20 30 V 35 M 26 30 V 35
                 M 5 14 H 10 M 5 20 H 10 M 5 26 H 10 M 30 14 H 35 M 30 20 H 35 M 30 26 H 35"
              stroke="#9A7451" strokeWidth="2.2" strokeLinecap="round"/></g>
    <g transform="translate(132.0 125.6) rotate(-14) scale(0.57) translate(-20 -20)" opacity="0.63"><path d="M 5 20 L 35 7 L 26 34 L 19 25 Z" fill="#3F6B29" opacity="0.85"/>
        <path d="M 19 25 L 35 7" stroke="#FFF3C4" strokeWidth="2" opacity="0.75"/></g>
    <g transform="translate(166.5 132.3) rotate(0) scale(0.62) translate(-20 -20)" opacity="0.82"><path d="M 14 12 L 6 20 L 14 28 M 26 12 L 34 20 L 26 28" stroke="#3F6B29"
              strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9"/></g>
    <g transform="translate(216.7 120.4) rotate(24) scale(0.75) translate(-20 -20)" opacity="0.67"><path d="M 9 4 H 25 L 32 11 V 36 H 9 Z" fill="#FFF3C4" opacity="0.92"/>
        <path d="M 25 4 V 11 H 32" fill="#C72828" opacity="0.55"/>
        <path d="M 13 18 H 28 M 13 24 H 28 M 13 30 H 23" stroke="#C72828" strokeWidth="2.4" strokeLinecap="round" opacity="0.7"/></g>
    <g transform="translate(259.0 120.8) rotate(8) scale(0.53) translate(-20 -20)" opacity="0.74"><rect x="10" y="10" width="20" height="20" rx="3" fill="#C72828" opacity="0.78"/>
        <rect x="15" y="15" width="10" height="10" rx="1.5" fill="#FFF3C4" opacity="0.85"/>
        <path d="M 14 5 V 10 M 20 5 V 10 M 26 5 V 10 M 14 30 V 35 M 20 30 V 35 M 26 30 V 35
                 M 5 14 H 10 M 5 20 H 10 M 5 26 H 10 M 30 14 H 35 M 30 20 H 35 M 30 26 H 35"
              stroke="#9A7451" strokeWidth="2.2" strokeLinecap="round"/></g>
    <g transform="translate(-3.2 171.0) rotate(0) scale(0.73) translate(-20 -20)" opacity="0.75"><rect x="9" y="19" width="22" height="16" rx="4" fill="#C72828" opacity="0.82"/>
        <path d="M 14 19 V 14 Q 14 8 20 8 Q 26 8 26 14 V 19" stroke="#9A7451" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <circle cx="20" cy="27" r="2.5" fill="#FFF3C4"/></g>
    <g transform="translate(45.5 176.5) rotate(-24) scale(0.53) translate(-20 -20)" opacity="0.72"><path d="M 14 12 L 6 20 L 14 28 M 26 12 L 34 20 L 26 28" stroke="#3F6B29"
              strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9"/></g>
    <g transform="translate(83.9 169.3) rotate(-14) scale(0.64) translate(-20 -20)" opacity="0.77"><ellipse cx="20" cy="11" rx="12" ry="4.5" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 11 V 29 Q 8 34 20 34 Q 32 34 32 29 V 11" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 20 Q 8 24.5 20 24.5 Q 32 24.5 32 20" stroke="#FFF3C4" strokeWidth="2" fill="none" opacity="0.75"/></g>
    <g transform="translate(134.5 178.1) rotate(8) scale(0.62) translate(-20 -20)" opacity="0.7"><ellipse cx="20" cy="11" rx="12" ry="4.5" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 11 V 29 Q 8 34 20 34 Q 32 34 32 29 V 11" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 20 Q 8 24.5 20 24.5 Q 32 24.5 32 20" stroke="#FFF3C4" strokeWidth="2" fill="none" opacity="0.75"/></g>
    <g transform="translate(174.8 173.8) rotate(8) scale(0.53) translate(-20 -20)" opacity="0.7"><path d="M 5 12 H 16 L 19 16 H 35 V 33 H 5 Z" fill="#3F6B29" opacity="0.82"/>
        <path d="M 5 12 H 16 L 19 16 H 35" stroke="#FFF3C4" strokeWidth="2" strokeLinejoin="round" opacity="0.7"/></g>
    <g transform="translate(217.2 173.5) rotate(24) scale(0.59) translate(-20 -20)" opacity="0.7"><path d="M 14 12 L 6 20 L 14 28 M 26 12 L 34 20 L 26 28" stroke="#3F6B29"
              strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9"/></g>
    <g transform="translate(259.6 166.7) rotate(8) scale(0.62) translate(-20 -20)" opacity="0.77"><path d="M 20 4 L 23 17 L 36 20 L 23 23 L 20 36 L 17 23 L 4 20 L 17 17 Z"
              fill="#FFF3C4" opacity="0.9"/></g>
    <g transform="translate(-4.8 212.7) rotate(-8) scale(0.61) translate(-20 -20)" opacity="0.7"><rect x="5" y="8" width="30" height="24" rx="3" fill="#C72828" opacity="0.8"/>
        <rect x="12" y="8" width="16" height="10" fill="#FFF3C4" opacity="0.85"/>
        <rect x="24" y="11" width="3" height="4" fill="#C72828"/>
        <rect x="10" y="23" width="20" height="6" fill="#FFF3C4" opacity="0.75"/></g>
    <g transform="translate(39.3 221.5) rotate(14) scale(0.66) translate(-20 -20)" opacity="0.63"><rect x="10" y="10" width="20" height="20" rx="3" fill="#C72828" opacity="0.78"/>
        <rect x="15" y="15" width="10" height="10" rx="1.5" fill="#FFF3C4" opacity="0.85"/>
        <path d="M 14 5 V 10 M 20 5 V 10 M 26 5 V 10 M 14 30 V 35 M 20 30 V 35 M 26 30 V 35
                 M 5 14 H 10 M 5 20 H 10 M 5 26 H 10 M 30 14 H 35 M 30 20 H 35 M 30 26 H 35"
              stroke="#9A7451" strokeWidth="2.2" strokeLinecap="round"/></g>
    <g transform="translate(89.5 215.2) rotate(14) scale(0.69) translate(-20 -20)" opacity="0.83"><path d="M 6 15 Q 20 4 34 15 M 10 21 Q 20 12 30 21 M 14 27 Q 20 22 26 27"
              stroke="#3F6B29" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85"/>
        <circle cx="20" cy="32" r="2.4" fill="#3F6B29" opacity="0.85"/></g>
    <g transform="translate(124.1 208.4) rotate(-24) scale(0.75) translate(-20 -20)" opacity="0.66"><path d="M 23 4 L 11 22 H 19 L 16 36 L 30 17 H 22 Z" fill="#E84827" opacity="0.9"
              stroke="#FFF3C4" strokeWidth="1.5" strokeLinejoin="round"/></g>
    <g transform="translate(162.2 219.0) rotate(8) scale(0.54) translate(-20 -20)" opacity="0.82"><ellipse cx="20" cy="11" rx="12" ry="4.5" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 11 V 29 Q 8 34 20 34 Q 32 34 32 29 V 11" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 20 Q 8 24.5 20 24.5 Q 32 24.5 32 20" stroke="#FFF3C4" strokeWidth="2" fill="none" opacity="0.75"/></g>
    <g transform="translate(221.4 214.9) rotate(-24) scale(0.55) translate(-20 -20)" opacity="0.82"><rect x="10" y="10" width="20" height="20" rx="3" fill="#C72828" opacity="0.78"/>
        <rect x="15" y="15" width="10" height="10" rx="1.5" fill="#FFF3C4" opacity="0.85"/>
        <path d="M 14 5 V 10 M 20 5 V 10 M 26 5 V 10 M 14 30 V 35 M 20 30 V 35 M 26 30 V 35
                 M 5 14 H 10 M 5 20 H 10 M 5 26 H 10 M 30 14 H 35 M 30 20 H 35 M 30 26 H 35"
              stroke="#9A7451" strokeWidth="2.2" strokeLinecap="round"/></g>
    <g transform="translate(255.3 210.6) rotate(-24) scale(0.65) translate(-20 -20)" opacity="0.76"><path d="M 5 12 H 16 L 19 16 H 35 V 33 H 5 Z" fill="#3F6B29" opacity="0.82"/>
        <path d="M 5 12 H 16 L 19 16 H 35" stroke="#FFF3C4" strokeWidth="2" strokeLinejoin="round" opacity="0.7"/></g>
    <g transform="translate(-5.4 261.2) rotate(-14) scale(0.52) translate(-20 -20)" opacity="0.77"><path d="M 5 20 L 35 7 L 26 34 L 19 25 Z" fill="#3F6B29" opacity="0.85"/>
        <path d="M 19 25 L 35 7" stroke="#FFF3C4" strokeWidth="2" opacity="0.75"/></g>
    <g transform="translate(45.1 252.9) rotate(-14) scale(0.54) translate(-20 -20)" opacity="0.75"><path d="M 5 20 L 35 7 L 26 34 L 19 25 Z" fill="#3F6B29" opacity="0.85"/>
        <path d="M 19 25 L 35 7" stroke="#FFF3C4" strokeWidth="2" opacity="0.75"/></g>
    <g transform="translate(86.2 254.8) rotate(0) scale(0.55) translate(-20 -20)" opacity="0.86"><path d="M 20 4 L 23 17 L 36 20 L 23 23 L 20 36 L 17 23 L 4 20 L 17 17 Z"
              fill="#FFF3C4" opacity="0.9"/></g>
    <g transform="translate(124.8 252.8) rotate(0) scale(0.66) translate(-20 -20)" opacity="0.82"><path d="M 9 4 H 25 L 32 11 V 36 H 9 Z" fill="#FFF3C4" opacity="0.92"/>
        <path d="M 25 4 V 11 H 32" fill="#C72828" opacity="0.55"/>
        <path d="M 13 18 H 28 M 13 24 H 28 M 13 30 H 23" stroke="#C72828" strokeWidth="2.4" strokeLinecap="round" opacity="0.7"/></g>
    <g transform="translate(161.1 256.2) rotate(-8) scale(0.59) translate(-20 -20)" opacity="0.75"><rect x="9" y="19" width="22" height="16" rx="4" fill="#C72828" opacity="0.82"/>
        <path d="M 14 19 V 14 Q 14 8 20 8 Q 26 8 26 14 V 19" stroke="#9A7451" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <circle cx="20" cy="27" r="2.5" fill="#FFF3C4"/></g>
    <g transform="translate(217.8 257.5) rotate(0) scale(0.53) translate(-20 -20)" opacity="0.81"><path d="M 23 4 L 11 22 H 19 L 16 36 L 30 17 H 22 Z" fill="#E84827" opacity="0.9"
              stroke="#FFF3C4" strokeWidth="1.5" strokeLinejoin="round"/></g>
    <g transform="translate(250.9 253.6) rotate(24) scale(0.57) translate(-20 -20)" opacity="0.72"><rect x="5" y="8" width="30" height="24" rx="3" fill="#C72828" opacity="0.8"/>
        <rect x="12" y="8" width="16" height="10" fill="#FFF3C4" opacity="0.85"/>
        <rect x="24" y="11" width="3" height="4" fill="#C72828"/>
        <rect x="10" y="23" width="20" height="6" fill="#FFF3C4" opacity="0.75"/></g>
    <g transform="translate(16.891635338062912 7.7685496093396305) rotate(-6) scale(0.5501401694196693) translate(-20 -20)" opacity="0.634359051750732"><ellipse cx="20" cy="11" rx="12" ry="4.5" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 11 V 29 Q 8 34 20 34 Q 32 34 32 29 V 11" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 20 Q 8 24.5 20 24.5 Q 32 24.5 32 20" stroke="#FFF3C4" strokeWidth="2" fill="none" opacity="0.75"/></g>
    <g transform="translate(56.80690461390088 3.897939660180283) rotate(-18) scale(0.5453808622505184) translate(-20 -20)" opacity="0.7966073840719468"><path d="M 14 12 L 6 20 L 14 28 M 26 12 L 34 20 L 26 28" stroke="#3F6B29"
              strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9"/></g>
    <g transform="translate(114.17464342937956 6.195393068973369) rotate(-18) scale(0.5778038270985215) translate(-20 -20)" opacity="0.7831511838614553"><path d="M 14 12 L 6 20 L 14 28 M 26 12 L 34 20 L 26 28" stroke="#3F6B29"
              strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9"/></g>
    <g transform="translate(157.95708077396742 8.280083257870192) rotate(-6) scale(0.6111975731585761) translate(-20 -20)" opacity="0.6342254157889364"><path d="M 23 4 L 11 22 H 19 L 16 36 L 30 17 H 22 Z" fill="#E84827" opacity="0.9"
              stroke="#FFF3C4" strokeWidth="1.5" strokeLinejoin="round"/></g>
    <g transform="translate(211.61058673683604 7.4331099531947284) rotate(-6) scale(0.4849306300349277) translate(-20 -20)" opacity="0.6948828452524254"><ellipse cx="20" cy="11" rx="12" ry="4.5" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 11 V 29 Q 8 34 20 34 Q 32 34 32 29 V 11" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 20 Q 8 24.5 20 24.5 Q 32 24.5 32 20" stroke="#FFF3C4" strokeWidth="2" fill="none" opacity="0.75"/></g>
    <g transform="translate(253.70996444039795 8.767749506870112) rotate(-18) scale(0.5520716648284579) translate(-20 -20)" opacity="0.7011271079401818"><rect x="5" y="8" width="30" height="24" rx="3" fill="#C72828" opacity="0.8"/>
        <rect x="12" y="8" width="16" height="10" fill="#FFF3C4" opacity="0.85"/>
        <rect x="24" y="11" width="3" height="4" fill="#C72828"/>
        <rect x="10" y="23" width="20" height="6" fill="#FFF3C4" opacity="0.75"/></g>
    <g transform="translate(6.0283067788183216 64.41482521700098) rotate(18) scale(0.5160927559395622) translate(-20 -20)" opacity="0.6425419275539916"><ellipse cx="20" cy="11" rx="12" ry="4.5" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 11 V 29 Q 8 34 20 34 Q 32 34 32 29 V 11" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 20 Q 8 24.5 20 24.5 Q 32 24.5 32 20" stroke="#FFF3C4" strokeWidth="2" fill="none" opacity="0.75"/></g>
    <g transform="translate(3.5905141976416273 113.53152360720516) rotate(6) scale(0.5199622301033424) translate(-20 -20)" opacity="0.674934042324533"><path d="M 14 12 L 6 20 L 14 28 M 26 12 L 34 20 L 26 28" stroke="#3F6B29"
              strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9"/></g>
    <g transform="translate(3.3565695604157613 157.10924210284793) rotate(6) scale(0.6213736586186923) translate(-20 -20)" opacity="0.6821332036238371"><rect x="9" y="19" width="22" height="16" rx="4" fill="#C72828" opacity="0.82"/>
        <path d="M 14 19 V 14 Q 14 8 20 8 Q 26 8 26 14 V 19" stroke="#9A7451" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <circle cx="20" cy="27" r="2.5" fill="#FFF3C4"/></g>
    <g transform="translate(8.152764229842575 210.69923569388465) rotate(18) scale(0.6369134620349499) translate(-20 -20)" opacity="0.6754544687765794"><rect x="5" y="8" width="30" height="24" rx="3" fill="#C72828" opacity="0.8"/>
        <rect x="12" y="8" width="16" height="10" fill="#FFF3C4" opacity="0.85"/>
        <rect x="24" y="11" width="3" height="4" fill="#C72828"/>
        <rect x="10" y="23" width="20" height="6" fill="#FFF3C4" opacity="0.75"/></g>
    <g transform="translate(250.40383774680225 57.65432629409883) rotate(18) scale(0.6066646852566666) translate(-20 -20)" opacity="0.7658327638343952"><ellipse cx="20" cy="11" rx="12" ry="4.5" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 11 V 29 Q 8 34 20 34 Q 32 34 32 29 V 11" fill="#3F6B29" opacity="0.85"/>
        <path d="M 8 20 Q 8 24.5 20 24.5 Q 32 24.5 32 20" stroke="#FFF3C4" strokeWidth="2" fill="none" opacity="0.75"/></g>
    <g transform="translate(252.7978637515609 113.13778617677283) rotate(18) scale(0.48058867592953686) translate(-20 -20)" opacity="0.737032616502123"><path d="M 6 15 Q 20 4 34 15 M 10 21 Q 20 12 30 21 M 14 27 Q 20 22 26 27"
              stroke="#3F6B29" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85"/>
        <circle cx="20" cy="32" r="2.4" fill="#3F6B29" opacity="0.85"/></g>
    <g transform="translate(250.32306906369976 164.52532901734435) rotate(6) scale(0.5291012757403869) translate(-20 -20)" opacity="0.7822994808143214"><path d="M 20 4 L 23 17 L 36 20 L 23 23 L 20 36 L 17 23 L 4 20 L 17 17 Z"
              fill="#FFF3C4" opacity="0.9"/></g>
    <g transform="translate(250.88626143983066 205.1588332083684) rotate(-6) scale(0.5854625912240037) translate(-20 -20)" opacity="0.7918506966471133"><path d="M 6 15 Q 20 4 34 15 M 10 21 Q 20 12 30 21 M 14 27 Q 20 22 26 27"
              stroke="#3F6B29" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85"/>
        <circle cx="20" cy="32" r="2.4" fill="#3F6B29" opacity="0.85"/></g>
    <g transform="translate(59.10967318125388 250.3079375198186) rotate(-6) scale(0.6741422349832452) translate(-20 -20)" opacity="0.6920732163259282"><path d="M 10 29 Q 4 29 4 23 Q 4 18 9 17 Q 10 10 18 10 Q 24 10 26 15 Q 33 15 33 22 Q 33 29 27 29 Z"
              fill="#FFF3C4" opacity="0.85"/></g>
    <g transform="translate(108.78665084103038 253.14225602958385) rotate(-6) scale(0.6421497318425654) translate(-20 -20)" opacity="0.7863385598040691"><path d="M 5 20 L 35 7 L 26 34 L 19 25 Z" fill="#3F6B29" opacity="0.85"/>
        <path d="M 19 25 L 35 7" stroke="#FFF3C4" strokeWidth="2" opacity="0.75"/></g>
    <g transform="translate(160.80829361356237 248.62850217185132) rotate(18) scale(0.5101010369615074) translate(-20 -20)" opacity="0.6439921225622453"><path d="M 14 12 L 6 20 L 14 28 M 26 12 L 34 20 L 26 28" stroke="#3F6B29"
              strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9"/></g>
    <g transform="translate(211.92111019497148 247.46586250392625) rotate(18) scale(0.6412215861514122) translate(-20 -20)" opacity="0.6502325127841233"><path d="M 20 4 L 23 17 L 36 20 L 23 23 L 20 36 L 17 23 L 4 20 L 17 17 Z"
              fill="#FFF3C4" opacity="0.9"/></g>
  </g>
  <g fill="none" stroke="#FFFFFF" strokeWidth="10.5" strokeLinecap="round" strokeLinejoin="round">

    
    <rect x="20" y="36" width="100" height="92" rx="20" />
    <path d="M 12 136 H 128 C 128 149 118 156 70 156 C 22 156 12 149 12 136 Z" />
    <path d="M 37 56 H 70 Q 76 56 76 62 V 84 H 103 Q 106 84 106 87 V 112 H 37 Q 34 112 34 109 V 59 Q 34 56 37 56 Z" />
    <path d="M 34 40 H 96" />
    <path d="M 36 122 H 104" strokeWidth="10" />

    
    <rect x="136" y="104" width="100" height="92" rx="20" />
    <path d="M 128 204 H 244 C 244 217 234 224 186 224 C 138 224 128 217 128 204 Z" />
    <path d="M 153 124 H 186 Q 192 124 192 130 V 152 H 219 Q 222 152 222 155 V 180 H 153 Q 150 180 150 177 V 127 Q 150 124 153 124 Z" />
    <path d="M 150 108 H 212" />
    <path d="M 152 190 H 220" strokeWidth="10" />

    
    

    
    

  <g opacity={incomingActive ? 1 : 0.55} style={{ transition: 'opacity 250ms ease' }}>
      <path d="M 210 86 V 54 Q 210 40 196 40 H 164" />
    <path d="M 178 26 L 162 40 L 178 54" />
    </g>
    <g opacity={outgoingActive ? 1 : 0.55} style={{ transition: 'opacity 250ms ease' }}>
      <path d="M 46 170 V 202 Q 46 216 60 216 H 92" />
    <path d="M 78 202 L 94 216 L 78 230" />
    </g>
  </g>
      {isRotating && (
        <circle
          cx="128"
          cy="128"
          r="118"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="3"
          strokeDasharray="10 14"
          className="animate-spin"
          style={{ transformOrigin: '128px 128px' }}
        />
      )}
    </>
  )
}
// <<< fileTransfer:end
