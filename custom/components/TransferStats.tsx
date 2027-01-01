// >>> fileTransfer:begin — live upload/download speed, total traffic and 5-minute flow chart
import React, { JSX } from 'react'
import {
  formatBytes,
  formatSpeed,
  pickSizeUnit,
  TransferSnapshot,
} from '../transfer-stats'

const W = 320
const H = 68
const PAD = 4

function niceAxisMax(peak: number): { max: number; label: string } {
  const { divisor, unit } = pickSizeUnit(peak)
  const raw = Math.max(peak / divisor, 1)
  let magnitude = 1
  while (magnitude * 10 < raw) magnitude *= 10
  const nice = [1, 2, 2.5, 5, 10].find((s) => s * magnitude >= raw) ?? 10 * magnitude
  return {
    max: nice * divisor,
    label: `${Number(nice.toFixed(1))} ${unit}/s`,
  }
}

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
  const { max, label: axisLabel } = niceAxisMax(meter.peak)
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
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-16"
          preserveAspectRatio="none"
          role="img"
          aria-label={`${label} 近 5 分钟网速曲线，纵轴单位 ${axisLabel}`}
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
        <span className="absolute top-0 right-1 text-[9px] text-stone-500 dark:text-stone-400 pointer-events-none">
          {axisLabel}
        </span>
        <span className="absolute bottom-0 left-1 text-[9px] text-stone-500 dark:text-stone-400 pointer-events-none">
          0 B/s
        </span>
      </div>
      <div className="flex flex-wrap justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400">
        <span>近 5 分钟 · 峰值 {formatSpeed(meter.peak)}</span>
        <span>累计 {formatBytes(meter.total)}</span>
      </div>
    </div>
  )
}

export default TransferStats
// <<< fileTransfer:end
