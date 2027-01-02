// >>> fileTransfer:begin — TransferMeter rolling-window curve regression tests
import { describe, it, expect } from 'vitest'
import { TransferMeter } from '../../custom/transfer-stats'

const T0 = 1_700_000_000_000

describe('TransferMeter', () => {
  it('moves successive seconds rightwards so the curve shows history', () => {
    const m = new TransferMeter()
    m.record(100, T0)
    m.record(200, T0 + 1000)
    m.record(300, T0 + 2000)
    const s = m.snapshot(T0 + 2000)
    expect(s.series[297]).toBe(100)
    expect(s.series[298]).toBe(200)
    expect(s.series[299]).toBe(300)
    expect(s.total).toBe(600)
  })

  it('fills idle seconds with zeros instead of dropping data', () => {
    const m = new TransferMeter()
    m.record(100, T0)
    const s = m.snapshot(T0 + 5000)
    expect(s.series[294]).toBe(100)
    expect(s.series.slice(295, 300).every((v) => v === 0)).toBe(true)
  })

  it('rolls the whole window once it is older than 5 minutes', () => {
    const m = new TransferMeter()
    m.record(100, T0)
    const s = m.snapshot(T0 + 301_000)
    expect(s.series.every((v) => v === 0)).toBe(true)
    expect(s.total).toBe(100)
  })

  it('keeps speed responsive via the extrapolated current second', () => {
    const m = new TransferMeter()
    m.record(1000, T0)
    m.record(1000, T0 + 1000)
    const s = m.snapshot(T0 + 1500)
    expect(s.speed).toBeGreaterThan(0)
  })

  it('reset clears buckets and totals', () => {
    const m = new TransferMeter()
    m.record(100, T0)
    m.reset()
    const s = m.snapshot(T0)
    expect(s.series.every((v) => v === 0)).toBe(true)
    expect(s.total).toBe(0)
    expect(s.speed).toBe(0)
  })
})
// <<< fileTransfer:end
