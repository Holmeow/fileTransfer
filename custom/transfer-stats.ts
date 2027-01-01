// >>> fileTransfer:begin — real-time speed / total / 5-minute flow meter
import { STATS_WINDOW_SECONDS } from './constants'

export type TransferSnapshot = {
  speed: number
  total: number
  peak: number
  series: number[]
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let value = bytes
  let i = 0
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024
    i++
  }
  return `${value.toFixed(i === 0 ? 0 : value < 10 ? 2 : 1)} ${units[i]}`
}

export function formatSpeed(bytesPerSec: number): string {
  return `${formatBytes(bytesPerSec)}/s`
}

export class TransferMeter {
  private buckets: number[] = new Array(STATS_WINDOW_SECONDS).fill(0)
  private bucketStart = 0
  private totalBytes = 0

  record(delta: number, now: number = Date.now()): void {
    if (!Number.isFinite(delta) || delta <= 0) return
    const idx = Math.floor(now / 1000)
    if (this.bucketStart === 0) {
      this.bucketStart = idx
    }
    while (this.bucketStart < idx) {
      this.bucketStart++
      this.buckets.shift()
      this.buckets.push(0)
    }
    const pos = Math.min(
      STATS_WINDOW_SECONDS - 1,
      Math.max(0, idx - this.bucketStart),
    )
    this.buckets[pos] += delta
    this.totalBytes += delta
  }

  snapshot(now: number = Date.now()): TransferSnapshot {
    const idx = Math.floor(now / 1000)
    const end = Math.min(
      STATS_WINDOW_SECONDS - 1,
      Math.max(0, idx - this.bucketStart),
    )
    let sum = 0
    let count = 0
    for (let i = Math.max(0, end - 2); i <= end; i++) {
      sum += this.buckets[i]
      count++
    }
    return {
      speed: count ? sum / count : 0,
      total: this.totalBytes,
      peak: Math.max(...this.buckets),
      series: [...this.buckets],
    }
  }

  reset(): void {
    this.buckets = new Array(STATS_WINDOW_SECONDS).fill(0)
    this.bucketStart = 0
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
