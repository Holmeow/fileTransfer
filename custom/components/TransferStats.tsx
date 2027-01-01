// >>> fileTransfer:begin — live upload/download speed, total traffic and 5-minute flow chart
import React, { JSX } from 'react'
import { formatBytes, formatSpeed, TransferSnapshot } from '../transfer-stats'

const W = 320
const H = 68
const PAD = 4

export function TransferStats({
  label,
  meter,
  accent = '#2563eb',
}: {
  label: string
  meter: TransferSnapshot
  accent?: string
}): JSX.Element {
  const series = meter.series
  const max = Math.max(meter.peak, 1024 * 1024)
  const step = W / Math.max(1, series.length - 1)
  const y = (v: number): number =>
    H - PAD - (Math.min(v, max) / max) * (H - PAD * 2)
  const points = series.map((v, i) => `${(i * step).toFixed(1)},${y(v).toFixed(1)}`)
  const line = `M${points.join(' L')}`
  const area = `${line} L${W},${H} L0,${H} Z`

  return (
    <div className="w-full rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 p-3 space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-stone-700 dark:text-stone-200">
          {label}
        </span>
        <span className="font-semibold text-stone-900 dark:text-stone-50 text-sm">
          {formatSpeed(meter.speed)}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-16"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${label} 近 5 分钟网速曲线`}
      >
        <line
          x1="0"
          y1={H / 2}
          x2={W}
          y2={H / 2}
          stroke="currentColor"
          strokeOpacity="0.12"
          strokeWidth="0.5"
        />
        <path d={area} fill={accent} fillOpacity="0.15" />
        <path
          d={line}
          fill="none"
          stroke={accent}
          strokeWidth="1.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="flex flex-wrap justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400">
        <span>近 5 分钟 · 峰值 {formatSpeed(meter.peak)}</span>
        <span>累计 {formatBytes(meter.total)}</span>
      </div>
    </div>
  )
}

export default TransferStats
// <<< fileTransfer:end
