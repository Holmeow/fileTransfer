// >>> fileTransfer:begin — real-time speed / total / 5-minute flow meter
import { STATS_WINDOW_SECONDS } from './constants'

export type TransferSnapshot = {
  speed: number
  total: number
  peak: number
  series: number[]
}

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const

export function pickSizeUnit(bytes: number): {
  divisor: number
  unit: (typeof SIZE_UNITS)[number]
} {
  let value = Number.isFinite(bytes) && bytes > 0 ? bytes : 0
  let i = 0
  while (value >= 1024 && i < SIZE_UNITS.length - 1) {
    value /= 1024
    i++
  }
  return { divisor: 1024 ** i, unit: SIZE_UNITS[i] }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const { divisor, unit } = pickSizeUnit(bytes)
  const value = bytes / divisor
  const digits = unit === 'B' ? 0 : value < 10 ? 2 : value < 100 ? 1 : 0
  return `${value.toFixed(digits)} ${unit}`
}

export function formatSpeed(bytesPerSec: number): string {
  return `${formatBytes(bytesPerSec)}/s`
}

export class TransferMeter {
  // buckets[0] is the oldest second of the window, buckets[len-1] the newest;
  // the chart draws the series left (old) to right (now).
  private buckets: number[] = new Array(STATS_WINDOW_SECONDS).fill(0)
  // Unix second that buckets[0] corresponds to; 0 = window not started yet.
  private windowStart = 0
  private totalBytes = 0

  // Rolls the window forward so buckets[STATS_WINDOW_SECONDS - 1] always
  // corresponds to the current wall-clock second. Idle seconds become zeros,
  // so the curve keeps flowing to the left while time passes.
  private roll(now: number): void {
    const idx = Math.floor(now / 1000)
    if (this.windowStart === 0) this.windowStart = idx
    const offset = idx - this.windowStart
    if (offset <= 0) return
    if (offset >= STATS_WINDOW_SECONDS) {
      // Nothing in the window is recent enough; start a fresh one.
      this.buckets.fill(0)
      this.windowStart = idx
      return
    }
    this.buckets.splice(0, offset)
    while (this.buckets.length < STATS_WINDOW_SECONDS) this.buckets.push(0)
    this.windowStart = idx
  }

  record(delta: number, now: number = Date.now()): void {
    if (!Number.isFinite(delta) || delta <= 0) return
    this.roll(now)
    this.buckets[STATS_WINDOW_SECONDS - 1] += delta
    this.totalBytes += delta
  }

  snapshot(now: number = Date.now()): TransferSnapshot {
    this.roll(now)
    const end = STATS_WINDOW_SECONDS - 1
    // The newest bucket is still filling; extrapolate it from the elapsed
    // fraction of the second so the live speed stays responsive, and fall
    // back to the recent full seconds when this one has no data yet.
    const frac = Math.min(1, Math.max((now % 1000) / 1000, 0.25))
    const currentRate = this.buckets[end] > 0 ? this.buckets[end] / frac : 0
    const recentRate =
      (this.buckets[end - 1] + this.buckets[end - 2]) / 2
    const speed = currentRate > 0 ? (currentRate + recentRate) / 2 : recentRate
    return {
      speed,
      total: this.totalBytes,
      peak: Math.max(...this.buckets),
      series: [...this.buckets],
    }
  }

  reset(): void {
    this.buckets = new Array(STATS_WINDOW_SECONDS).fill(0)
    this.windowStart = 0
    this.totalBytes = 0
  }
}

export const EMPTY_SNAPSHOT: TransferSnapshot = {
  speed: 0,
  total: 0,
  peak: 0,
  series: new Array(STATS_WINDOW_SECONDS).fill(0),
}
// <<< fileTransfer:end
