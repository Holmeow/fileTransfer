import { JSX } from 'react'

// >>> fileTransfer:begin — replaced upstream FilePizza wordmark with fileTransfer branding
export default function Wordmark(): JSX.Element {
  return (
    <svg
      width="520"
      height="128"
      viewBox="0 0 520 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-12 w-auto"
      aria-label="fileTransfer logo"
      role="img"
    >
      <rect x="0" y="14" width="92" height="92" rx="20" fill="#2563eb" />
      <path
        d="M22 46H67M67 46L57 36M67 46L57 56"
        stroke="#ffffff"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M70 74H25M25 74L35 64M25 74L35 84"
        stroke="#ffffff"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="112"
        y="85"
        fill="currentColor"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontSize="66"
        fontWeight="700"
        letterSpacing="-1.5"
      >
        fileTransfer
      </text>
    </svg>
  )
}
// <<< fileTransfer:end
