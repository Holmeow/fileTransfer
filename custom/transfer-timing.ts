// >>> fileTransfer:begin — HH:MM:SS transfer timing estimates (per file & whole task)
import { useEffect, useState } from 'react'

// Ticking wall clock (ms) that re-renders once per interval while `active`,
// so elapsed-time displays keep counting without waiting for data chunks.
export function useNow(active: boolean, intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [active, intervalMs])
  return now
}

// Formats a duration in seconds as HH:MM:SS. Unknown / invalid values render
// as a dash placeholder so callers can distinguish "not estimable yet".
export function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '--:--:--'
  const s = Math.floor(totalSeconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const pad = (n: number): string => String(n).padStart(2, '0')
  return `${pad(h)}:${pad(m)}:${pad(sec)}`
}

// Remaining time in seconds from remaining bytes and the live speed.
// Returns 0 when nothing is left, null when the speed is unknown or zero
// (caller renders the dash placeholder).
export function estimateRemainingSeconds(
  remainingBytes: number,
  speedBytesPerSec: number,
): number | null {
  if (!Number.isFinite(remainingBytes) || remainingBytes <= 0) return 0
  if (!Number.isFinite(speedBytesPerSec) || speedBytesPerSec <= 0) return null
  return remainingBytes / speedBytesPerSec
}

// Raw per-file progress recorded by the transfer protocol wrapper. Timestamps
// are epoch ms; startedAt stays null until the first data packet of that file.
export type FileTiming = {
  startedAt: number | null
  finishedAt: number | null
  bytes: number
}

export type TimingView = {
  elapsed: number | null
  remaining: number | null
  total: number | null
}

// View for one file: elapsed runs from its first data packet; remaining comes
// from the live speed; total = elapsed + remaining, so it is allowed to
// fluctuate with the network.
export function fileTimingView(
  timing: FileTiming | null | undefined,
  size: number,
  speed: number,
  now: number,
): TimingView | null {
  if (!timing || timing.startedAt == null) return null
  const end = timing.finishedAt ?? now
  const elapsed = Math.max(0, (end - timing.startedAt) / 1000)
  const remaining =
    timing.finishedAt != null
      ? 0
      : estimateRemainingSeconds(Math.max(0, size - timing.bytes), speed)
  const total = remaining == null ? null : elapsed + remaining
  return { elapsed, remaining, total }
}
// <<< fileTransfer:end
