import { JSX } from 'react'

// >>> fileTransfer:begin — new brand wordmark (shared artwork)
import TransferArtwork from '../../custom/components/TransferArtwork'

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
      <svg x="0" y="14" width="92" height="92" viewBox="0 0 256 256">
        <TransferArtwork />
      </svg>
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
