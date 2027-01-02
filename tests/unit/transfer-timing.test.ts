// >>> fileTransfer:begin — HH:MM:SS timing estimate tests
import { describe, it, expect } from 'vitest'
import {
  formatDuration,
  estimateRemainingSeconds,
  fileTimingView,
} from '../../custom/transfer-timing'

const NOW = 1_700_000_000_000

describe('formatDuration', () => {
  it('formats seconds as HH:MM:SS', () => {
    expect(formatDuration(0)).toBe('00:00:00')
    expect(formatDuration(59)).toBe('00:00:59')
    expect(formatDuration(60)).toBe('00:01:00')
    expect(formatDuration(3661)).toBe('01:01:01')
    expect(formatDuration(36000)).toBe('10:00:00')
  })

  it('renders unknown or invalid values as dashes', () => {
    expect(formatDuration(NaN)).toBe('--:--:--')
    expect(formatDuration(-1)).toBe('--:--:--')
    expect(formatDuration(Infinity)).toBe('--:--:--')
  })
})

describe('estimateRemainingSeconds', () => {
  it('returns 0 when nothing remains', () => {
    expect(estimateRemainingSeconds(0, 100)).toBe(0)
    expect(estimateRemainingSeconds(-5, 100)).toBe(0)
  })

  it('returns null when the speed is unknown or zero', () => {
    expect(estimateRemainingSeconds(100, 0)).toBeNull()
    expect(estimateRemainingSeconds(100, NaN)).toBeNull()
  })

  it('divides remaining bytes by the live speed', () => {
    expect(estimateRemainingSeconds(300, 100)).toBe(3)
  })
})

describe('fileTimingView', () => {
  it('returns null before the file has started', () => {
    expect(
      fileTimingView(
        { startedAt: null, finishedAt: null, bytes: 0 },
        1000,
        100,
        NOW,
      ),
    ).toBeNull()
    expect(fileTimingView(null, 1000, 100, NOW)).toBeNull()
  })

  it('computes elapsed, remaining and projected total', () => {
    const v = fileTimingView(
      { startedAt: NOW - 10_000, finishedAt: null, bytes: 500 },
      1000,
      50,
      NOW,
    )!
    expect(v.elapsed).toBe(10)
    expect(v.remaining).toBe(10)
    expect(v.total).toBe(20)
  })

  it('returns null total when the speed is unknown', () => {
    const v = fileTimingView(
      { startedAt: NOW - 10_000, finishedAt: null, bytes: 500 },
      1000,
      0,
      NOW,
    )!
    expect(v.elapsed).toBe(10)
    expect(v.remaining).toBeNull()
    expect(v.total).toBeNull()
  })

  it('freezes the view once the file finished', () => {
    const v = fileTimingView(
      { startedAt: NOW - 20_000, finishedAt: NOW - 5_000, bytes: 1000 },
      1000,
      50,
      NOW,
    )!
    expect(v.elapsed).toBe(15)
    expect(v.remaining).toBe(0)
    expect(v.total).toBe(15)
  })
})
// <<< fileTransfer:end
