// >>> fileTransfer:begin — hook turning a cumulative byte counter into a live meter
import { useEffect, useRef, useState } from 'react'
import { EMPTY_SNAPSHOT, TransferMeter, TransferSnapshot } from './transfer-stats'

export function useTransferMeter(
  cumulativeBytes: number,
  active: boolean,
): TransferSnapshot {
  const meterRef = useRef<TransferMeter | null>(null)
  const lastRef = useRef(0)
  const [snapshot, setSnapshot] = useState<TransferSnapshot>(EMPTY_SNAPSHOT)

  useEffect(() => {
    if (!meterRef.current) meterRef.current = new TransferMeter()
    if (!active) return
    const delta = cumulativeBytes - lastRef.current
    if (delta > 0) {
      meterRef.current.record(delta)
      lastRef.current = cumulativeBytes
      setSnapshot(meterRef.current.snapshot())
    }
  }, [cumulativeBytes, active])

  useEffect(() => {
    if (!active) return
    const id = setInterval(() => {
      if (meterRef.current) setSnapshot(meterRef.current.snapshot())
    }, 1000)
    return () => clearInterval(id)
  }, [active])

  return snapshot
}
// <<< fileTransfer:end
