import React, { JSX, useState, useCallback, useEffect } from 'react'
import { useDownloader } from '../hooks/useDownloader'
import PasswordField from './PasswordField'
import UnlockButton from './UnlockButton'
import Loading from './Loading'
import UploadFileList from './UploadFileList'
import DownloadButton from './DownloadButton'
import StopButton from './StopButton'
import ProgressBar from './ProgressBar'
import TitleText from './TitleText'
import SubtitleText from './SubtitleText'
import ReturnHome from './ReturnHome'
import { ErrorMessage } from './ErrorMessage'
// >>> fileTransfer:begin — transfer stats & timing
import TransferStats from '../../custom/components/TransferStats'
import { useTransferMeter } from '../../custom/use-transfer-meter'
import type { TransferSnapshot } from '../../custom/transfer-stats'
import {
  TaskTimingSummary,
} from '../../custom/components/TransferTiming'
import {
  useNow,
  fileTimingView,
  estimateRemainingSeconds,
  formatDuration,
  type FileTiming,
} from '../../custom/transfer-timing'
// <<< fileTransfer:end

interface FileInfo {
  fileName: string
  size: number
  type: string
}

export function ConnectingToUploader({
  showTroubleshootingAfter = 3000,
}: {
  showTroubleshootingAfter?: number
}): JSX.Element {
  const [showTroubleshooting, setShowTroubleshooting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTroubleshooting(true)
    }, showTroubleshootingAfter)
    return () => clearTimeout(timer)
  }, [showTroubleshootingAfter])

  if (!showTroubleshooting) {
    return <Loading text="正在连接上传方…" />
  }

  return (
    <>
      <Loading text="正在连接上传方…" />

      <div className="bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-8 max-w-md w-full">
        <h2 className="text-xl font-bold mb-4 text-stone-900 dark:text-stone-50">
          连接遇到问题？
        </h2>

        <div className="space-y-4 text-stone-700 dark:text-stone-300">
          <p>
            fileTransfer 使用浏览器之间的直连传输，有时连接可能受阻。常见原因如下：
          </p>

          <ul className="list-none space-y-3">
            <li className="flex items-start gap-3 px-4 py-2 rounded-lg bg-stone-100 dark:bg-stone-800">
              <span className="text-base">🚪</span>
              <span className="text-sm">
                上传方可能已关闭浏览器、网络中断或停止了上传。由于文件在浏览器之间直接传输，上传方需全程保持在线。
              </span>
            </li>
            <li className="flex items-start gap-3 px-4 py-2 rounded-lg bg-stone-100 dark:bg-stone-800">
              <span className="text-base">🔒</span>
              <span className="text-sm">
                当前网络防火墙或 NAT 设置较严格（例如未开启 UPnP）
              </span>
            </li>
            <li className="flex items-start gap-3 px-4 py-2 rounded-lg bg-stone-100 dark:bg-stone-800">
              <span className="text-base">🌐</span>
              <span className="text-sm">
                部分公司或校园网络禁止点对点直连
              </span>
            </li>
          </ul>
        </div>
      </div>
      <ReturnHome />
    </>
  )
}

export function DownloadComplete({
  filesInfo,
  bytesDownloaded,
  totalSize,
}: {
  filesInfo: FileInfo[]
  bytesDownloaded: number
  totalSize: number
}): JSX.Element {
  return (
    <>
      <TitleText>
        已下载 {filesInfo.length} 个文件。
      </TitleText>
      <div className="flex flex-col space-y-5 w-full">
        <UploadFileList files={filesInfo} />
        <div className="w-full">
          <ProgressBar value={bytesDownloaded} max={totalSize} />
        </div>
        <ReturnHome />
      </div>
    </>
  )
}

export function DownloadInProgress({
  filesInfo,
  bytesDownloaded,
  totalSize,
  onStop,
  // >>> fileTransfer:begin — transfer stats & timing
  meter,
  fileTimings,
  taskStart,
  taskEnd,
  // <<< fileTransfer:end
}: {
  filesInfo: FileInfo[]
  bytesDownloaded: number
  totalSize: number
  onStop: () => void
  // >>> fileTransfer:begin — transfer stats & timing
  meter?: TransferSnapshot
  fileTimings?: FileTiming[]
  taskStart?: number | null
  taskEnd?: number | null
  // <<< fileTransfer:end
}): JSX.Element {
  // >>> fileTransfer:begin — transfer stats & timing: per-file and overall
  // HH:MM:SS estimates, recomputed once per second while downloading.
  const now = useNow(true)
  const speed = meter?.speed ?? 0
  const fileViews = filesInfo.map((f, i) =>
    fileTimingView(fileTimings?.[i], f.size, speed, now),
  )
  const startedAt =
    taskStart ??
    fileTimings?.map((t) => t.startedAt).find((ts): ts is number => ts != null)
  const elapsed =
    startedAt != null
      ? Math.max(0, ((taskEnd ?? now) - startedAt) / 1000)
      : null
  const remaining = estimateRemainingSeconds(
    Math.max(0, totalSize - bytesDownloaded),
    speed,
  )
  const projected =
    elapsed != null && remaining != null ? elapsed + remaining : null
  // 预计总耗时: capture the first projection (after 3s so the speed has a
  // moment to stabilise) and keep it as the task's initial estimate.
  const [initialTotalSec, setInitialTotalSec] = useState<number | null>(null)
  useEffect(() => {
    if (initialTotalSec == null && projected != null && elapsed != null && elapsed >= 3) {
      setInitialTotalSec(projected)
    }
  }, [initialTotalSec, projected, elapsed])
  const initialTotal =
    initialTotalSec != null ? formatDuration(initialTotalSec) : '--:--:--'
  const elapsedStr = elapsed != null ? formatDuration(elapsed) : '--:--:--'
  const remainingStr =
    remaining != null ? formatDuration(remaining) : '--:--:--'
  const projectedStr =
    projected != null ? formatDuration(projected) : '--:--:--'
  const fileTimingRows = fileViews.map((v) =>
    v == null
      ? null
      : {
          elapsed: formatDuration(v.elapsed ?? NaN),
          total: v.total == null ? '--:--:--' : formatDuration(v.total),
          remaining:
            v.remaining == null ? '--:--:--' : formatDuration(v.remaining),
        },
  )
  // <<< fileTransfer:end
  return (
    <>
      <TitleText>
        正在下载 {filesInfo.length} 个文件。
      </TitleText>
      <div className="flex flex-col space-y-5 w-full">
        {/* >>> fileTransfer:begin — overall task timing, kept visually separate
            from the per-file lines below */}
        <TaskTimingSummary
          initialTotal={initialTotal}
          elapsed={elapsedStr}
          remaining={remainingStr}
          projectedTotal={projectedStr}
          done={taskEnd != null}
        />
        {/* <<< fileTransfer:end */}
        <UploadFileList files={filesInfo} timings={fileTimingRows} />
        <div className="w-full">
          <ProgressBar value={bytesDownloaded} max={totalSize} />
        </div>
        {/* fileTransfer:begin — transfer stats */}
        {meter && <TransferStats label="下载速度 / 总流量" meter={meter} />}
        {/* fileTransfer:end */}
        <div className="flex justify-center w-full">
          <StopButton onClick={onStop} isDownloading />
        </div>
      </div>
    </>
  )
}

export function ReadyToDownload({
  filesInfo,
  onStart,
}: {
  filesInfo: FileInfo[]
  onStart: () => void
}): JSX.Element {
  return (
    <>
      <TitleText>
        即将下载 {filesInfo.length} 个文件。
      </TitleText>
      <div className="flex flex-col space-y-5 w-full">
        <UploadFileList files={filesInfo} />
        <DownloadButton onClick={onStart} />
      </div>
    </>
  )
}

export function PasswordEntry({
  onSubmit,
  errorMessage,
}: {
  onSubmit: (password: string) => void
  errorMessage: string | null
}): JSX.Element {
  const [password, setPassword] = useState('')
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      onSubmit(password)
    },
    [onSubmit, password],
  )

  return (
    <>
      <TitleText>此次下载需要密码。</TitleText>
      <div className="flex flex-col space-y-5 w-full">
        <form
          action="#"
          method="post"
          onSubmit={handleSubmit}
          className="w-full"
        >
          <div className="flex flex-col space-y-5 w-full">
            <PasswordField
              value={password}
              onChange={setPassword}
              isRequired
              isInvalid={Boolean(errorMessage)}
            />
            <UnlockButton />
          </div>
        </form>
      </div>
      {errorMessage && <ErrorMessage message={errorMessage} />}
    </>
  )
}

export default function Downloader({
  uploaderPeerID,
  downloadOptions,
}: {
  uploaderPeerID: string
  downloadOptions?: Parameters<typeof useDownloader>[1]
}): JSX.Element {
  const {
    filesInfo,
    isConnected,
    isPasswordRequired,
    isStopped,
    isDownloading,
    isDone,
    errorMessage,
    submitPassword,
    startDownload,
    stopDownload,
    totalSize,
    bytesDownloaded,
    // >>> fileTransfer:begin — per-file progress & timing
    fileTimings,
    taskStart,
    taskEnd,
    // <<< fileTransfer:end
  } = useDownloader(uploaderPeerID, downloadOptions)
  // >>> fileTransfer:begin — transfer stats
  const meter = useTransferMeter(bytesDownloaded, isDownloading)
  // <<< fileTransfer:end

  if (isDone && filesInfo) {
    return (
      <DownloadComplete
        filesInfo={filesInfo}
        bytesDownloaded={bytesDownloaded}
        totalSize={totalSize}
      />
    )
  }

  if (isPasswordRequired) {
    return (
      <PasswordEntry errorMessage={errorMessage} onSubmit={submitPassword} />
    )
  }

  if (errorMessage) {
    return (
      <>
        <ErrorMessage message={errorMessage} />
        <ReturnHome />
      </>
    )
  }

  if (isStopped) {
    return (
      <>
        <TitleText>你已停止此次下载。</TitleText>
        <SubtitleText>刷新页面即可重新开始。</SubtitleText>
        <ReturnHome />
      </>
    )
  }

  if (isDownloading && filesInfo) {
    return (
      <DownloadInProgress
        filesInfo={filesInfo}
        bytesDownloaded={bytesDownloaded}
        totalSize={totalSize}
        onStop={stopDownload}
        // >>> fileTransfer:begin — transfer stats & timing
        meter={meter}
        fileTimings={fileTimings}
        taskStart={taskStart}
        taskEnd={taskEnd}
        // <<< fileTransfer:end
      />
    )
  }

  if (filesInfo) {
    return <ReadyToDownload filesInfo={filesInfo} onStart={startDownload} />
  }

  if (!isConnected) {
    return <ConnectingToUploader />
  }

  return <Loading text="出现异常，请刷新页面重试。" />
}
