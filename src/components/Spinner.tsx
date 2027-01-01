// >>> fileTransfer:begin — shared pizza-style tech artwork with direction highlight
import React, { JSX } from 'react'
import { useRotatingSpinner } from '../hooks/useRotatingSpinner'
import TransferArtwork from '../../custom/components/TransferArtwork'

export default function Spinner({
  direction,
}: {
  direction: 'up' | 'down'
}): JSX.Element {
  const isRotating = useRotatingSpinner()
  return (
    <div className="relative w-[300px] h-[300px]">
      <svg
        width="300"
        height="300"
        viewBox="0 0 256 256"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={direction === 'up' ? '双向文件传输，上传中' : '双向文件传输，下载中'}
      >
        <TransferArtwork direction={direction} isRotating={isRotating} />
      </svg>
    </div>
  )
}
// <<< fileTransfer:end
