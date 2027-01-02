import { useState, useCallback, useRef, useEffect } from 'react'
import { useWebRTCPeer } from '../components/WebRTCProvider'
import type { DownloadTransport } from '../types'
import {
  createDownloadSession,
  type DownloadSession,
  type FileSink,
} from '../protocol/downloader'
import {
  streamDownloadSingleFile,
  streamDownloadMultipleFiles,
} from '../utils/download'
import { getDeviceInfo } from '../utils/device-info'
import { setRotating } from './useRotatingSpinner'
// >>> fileTransfer:begin — subpath support
import { BASE_PATH } from '../../custom/base-path'
// <<< fileTransfer:end
// >>> fileTransfer:begin — per-file progress & timing
import type { FileTiming } from '../../custom/transfer-timing'
// <<< fileTransfer:end
export const UPLOADER_LEFT_MESSAGE =
  '上传方已停止分享或连接中断，下载未能完成。请让对方重新分享链接。'

const DISPLAY_ERRORS: Record<string, string> = {
  'Invalid password': '密码错误',
}

const cleanErrorMessage = (errorMessage: string): string =>
  DISPLAY_ERRORS[errorMessage] ??
  (errorMessage.startsWith('Could not connect to peer')
    ? '无法连接上传方，对方是否已关闭浏览器？'
    : errorMessage)

const getZipFilename = (): string => `fileTransfer-download-${Date.now()}.zip`

// The protocol itself lives in src/protocol/downloader.ts and is shared with
// the command line client. This hook gives it the browser's destination (a
// stream that becomes a download) and turns what happens into React state.
export function useDownloader(
  uploaderPeerID: string,
  {
    downloadSingle = streamDownloadSingleFile,
    downloadMultiple = streamDownloadMultipleFiles,
    location = globalThis.location,
  }: {
    downloadSingle?: typeof streamDownloadSingleFile
    downloadMultiple?: typeof streamDownloadMultipleFiles
    location?: Pick<Location, 'href'>
  } = {},
): {
  filesInfo: Array<{ fileName: string; size: number; type: string }> | null
  isConnected: boolean
  isPasswordRequired: boolean
  isStopped: boolean
  isDownloading: boolean
  isDone: boolean
  errorMessage: string | null
  submitPassword: (password: string) => void
  startDownload: () => void
  stopDownload: () => void
  totalSize: number
  bytesDownloaded: number
  // >>> fileTransfer:begin — per-file progress & timing
  fileTimings: FileTiming[]
  taskStart: number | null
  taskEnd: number | null
  // <<< fileTransfer:end
} {
  const { peer } = useWebRTCPeer()
  const [dataConnection, setDataConnection] =
    useState<DownloadTransport | null>(null)
  const session = useRef<DownloadSession | null>(null)
  const [filesInfo, setFilesInfo] = useState<Array<{
    fileName: string
    size: number
    type: string
  }> | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isPasswordRequired, setIsPasswordRequired] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isStopped, setIsStopped] = useState(false)
  const stoppedByUser = useRef(false)
  const [isDone, setDone] = useState(false)
  const [bytesDownloaded, setBytesDownloaded] = useState(0)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  // >>> fileTransfer:begin — per-file progress & timing
  // Raw progress accumulates in refs (written from protocol callbacks, never
  // read during render) and is flushed into state alongside bytesDownloaded
  // so the timing UI re-renders with the same cadence.
  const fileProgressRef = useRef<FileTiming[]>([])
  const taskStartRef = useRef<number | null>(null)
  const taskEndRef = useRef<number | null>(null)
  const [fileTimings, setFileTimings] = useState<FileTiming[]>([])
  const [taskStart, setTaskStart] = useState<number | null>(null)
  const [taskEnd, setTaskEnd] = useState<number | null>(null)
  const flushTimings = useCallback(() => {
    setFileTimings([...fileProgressRef.current])
    setTaskStart(taskStartRef.current)
  }, [])
  // <<< fileTransfer:end

  useEffect(() => {
    console.log('[Downloader] connecting to uploader', uploaderPeerID)
    const conn = peer.connect(uploaderPeerID, { reliable: true })
    setDataConnection(conn)

    const handleClose = () => {
      // A close nobody asked for (the uploader stopped, left or dropped off)
      // must not leave the page offering a download that can't start. Closes
      // after an error keep that error, and a finished download shows its own
      // page, so only the first message sticks.
      if (!stoppedByUser.current) {
        setErrorMessage((current) => current ?? UPLOADER_LEFT_MESSAGE)
      }
      setRotating(false)
      setDataConnection(null)
      setIsConnected(false)
      setIsDownloading(false)
    }

    const handleError = (err: Error) => {
      console.error('[Downloader] connection error:', err)
      setErrorMessage(cleanErrorMessage(err.message))
      if (conn.open) conn.close()
      else handleClose()
    }

    const current = createDownloadSession(conn, {
      requestInfo: () => getDeviceInfo(navigator.userAgent),
      logger: console,
      events: {
        onOpen: () => setIsConnected(true),
        onPasswordRequired: (message) => {
          setIsPasswordRequired(true)
          if (message) setErrorMessage(cleanErrorMessage(message))
        },
        onInfo: (files) => {
          setFilesInfo(files)
          setIsPasswordRequired(false)
          setErrorMessage(null)
        },
        onChunk: () => setRotating(true),
        onBytes: (count) => {
          setBytesDownloaded((bd) => bd + count)
          // >>> fileTransfer:begin — per-file progress & timing
          flushTimings()
          // <<< fileTransfer:end
        },
        onUploaderError: (message) => setErrorMessage(cleanErrorMessage(message)),
        onReport: () => {
          location.href = `${BASE_PATH}/reported`
        },
        onClose: handleClose,
        onTransportError: handleError,
      },
    })
    session.current = current
    peer.on('error', handleError)

    return () => {
      current.dispose()
      peer.off('error', handleError)
    }
  }, [peer, uploaderPeerID, location, flushTimings])

  const submitPassword = useCallback(
    (pass: string) => {
      if (!dataConnection) return
      session.current!.submitPassword(pass)
    },
    [dataConnection],
  )

  const startDownload = useCallback(() => {
    if (!filesInfo?.length || !dataConnection) return
    const download = session.current!
    setIsDownloading(true)

    // One stream per file. The ZIP of a multi-file download reads them in
    // order, while the protocol fills them in the same order.
    const fileStreams = filesInfo.map(() => {
      let controller!: ReadableStreamDefaultController<Uint8Array>
      const stream = new ReadableStream<Uint8Array>({
        start(ctrl) {
          controller = ctrl
        },
      })
      return { stream, controller }
    })
    const sinks: FileSink[] = fileStreams.map(({ controller }) => ({
      write: (chunk) => controller.enqueue(chunk),
      close: () => controller.close(),
      abort: (error) => controller.error(error),
    }))

    // >>> fileTransfer:begin — per-file progress & timing: wrap the sinks so
    // each file's byte count and first/last packet timestamps are recorded.
    fileProgressRef.current = filesInfo.map(
      (): FileTiming => ({ startedAt: null, finishedAt: null, bytes: 0 }),
    )
    taskStartRef.current = null
    taskEndRef.current = null
    const trackedSinks: FileSink[] = sinks.map((sink, i) => ({
      write: (chunk) => {
        const fp = fileProgressRef.current[i]
        if (fp) {
          const ts = Date.now()
          if (fp.startedAt == null) fp.startedAt = ts
          if (taskStartRef.current == null) taskStartRef.current = ts
          fp.bytes += chunk.byteLength
        }
        return sink.write(chunk)
      },
      close: () => {
        const fp = fileProgressRef.current[i]
        if (fp && fp.finishedAt == null) fp.finishedAt = Date.now()
        return sink.close()
      },
      abort: (error) => sink.abort(error),
    }))
    // <<< fileTransfer:end

    const downloads = filesInfo.map((info, i) => ({
      name: info.fileName.replace(/^\//, ''),
      size: info.size,
      stream: () => fileStreams[i].stream,
    }))

    const downloadPromise =
      downloads.length > 1
        ? downloadMultiple(downloads, getZipFilename())
        : downloadSingle(downloads[0], downloads[0].name)

    downloadPromise
      .then(() => {
        console.log('[Downloader] all files downloaded')
        // >>> fileTransfer:begin — per-file progress & timing
        if (taskEndRef.current == null) taskEndRef.current = Date.now()
        setFileTimings([...fileProgressRef.current])
        setTaskStart(taskStartRef.current)
        setTaskEnd(taskEndRef.current)
        // <<< fileTransfer:end
        download.done()
        setDone(true)
      })
      .catch((error) => {
        console.error('[Downloader] download error:', error)
        setErrorMessage('下载未能完成。')
        dataConnection.close()
      })

    // A failed transfer aborts the streams above, which fails the download.
    // >>> fileTransfer:begin — per-file progress & timing: use tracked sinks
    download.start((_info, i) => trackedSinks[i]).catch(() => {})
    // <<< fileTransfer:end
  }, [dataConnection, filesInfo, downloadSingle, downloadMultiple])

  const stopDownload = useCallback(() => {
    // TODO(@kern): Continue here with stop / pause logic
    stoppedByUser.current = true
    setIsStopped(true)
    if (dataConnection) {
      session.current!.pause()
    }
    setIsDownloading(false)
    setDone(false)
    setBytesDownloaded(0)
    setErrorMessage(null)
  }, [dataConnection])

  return {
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
    totalSize: filesInfo?.reduce((acc, info) => acc + info.size, 0) ?? 0,
    bytesDownloaded,
    // >>> fileTransfer:begin — per-file progress & timing
    fileTimings,
    taskStart,
    taskEnd,
    // <<< fileTransfer:end
  }
}
