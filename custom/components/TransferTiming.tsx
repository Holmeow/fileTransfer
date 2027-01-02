// >>> fileTransfer:begin — HH:MM:SS timing summary for the whole task and per-file rows
import React, { JSX } from 'react'


// Overall task timing, rendered above the whole file list. Layout: a bordered
// card of its own so it is visually separated from the per-file rows below.
export function TaskTimingSummary({
  initialTotal,
  elapsed,
  remaining,
  projectedTotal,
  done,
}: {
  // 预计总耗时: first projection captured shortly after the task started,
  // frozen afterwards as the initial estimate.
  initialTotal: string
  // 当前已耗时: time since the first data packet of the task.
  elapsed: string
  // 预计剩余耗时: live remaining estimate.
  remaining: string
  // 任务总耗时: live projection (elapsed + remaining) while running; the
  // actual total once the task has finished.
  projectedTotal: string
  done: boolean
}): JSX.Element {
  return (
    <div
      className="w-full rounded-lg border border-stone-300 dark:border-stone-600 bg-stone-100 dark:bg-stone-800 px-4 py-3"
      data-testid="task-timing-summary"
    >
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-medium text-stone-700 dark:text-stone-200">
        <span>预计总耗时 : {initialTotal}</span>
        <span>当前已耗时 : {elapsed}</span>
        <span>预计剩余耗时 : {remaining}</span>
        <span>
          任务总耗时 : {projectedTotal}
          {done ? '（已完成）' : ''}
        </span>
      </div>
    </div>
  )
}

// Timing line rendered directly above one file entry: elapsed / projected
// total on the left, remaining on the right.
export function FileTimingLine({
  elapsed,
  total,
  remaining,
}: {
  elapsed: string
  total: string
  remaining: string
}): JSX.Element {
  return (
    <div
      className="flex justify-between items-center gap-3 px-3 pt-2 text-[11px] text-stone-500 dark:text-stone-400"
      data-testid="file-timing-line"
    >
      <span className="truncate">
        当前已耗时/预计总耗时 : {elapsed} / {total}
      </span>
      <span className="whitespace-nowrap">预计剩余耗时 : {remaining}</span>
    </div>
  )
}
// <<< fileTransfer:end
