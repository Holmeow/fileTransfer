import React, { JSX, useCallback, useEffect } from 'react'
import { UploadedFile, UploaderConnectionStatus } from '../types'
import { useWebRTCPeer } from './WebRTCProvider'
import { QRCode } from 'react-qr-code'
import Loading from './Loading'
import StopButton from './StopButton'
import { useUploaderChannel } from '../hooks/useUploaderChannel'
import { useUploaderConnections } from '../hooks/useUploaderConnections'
import { CopyableInput } from './CopyableInput'
import { ConnectionListItem } from './ConnectionListItem'
import { ErrorMessage } from './ErrorMessage'
import { setRotating } from '../hooks/useRotatingSpinner'
// >>> fileTransfer:begin — transfer stats
import TransferStats from '../../custom/components/TransferStats'
import { useTransferMeter } from '../../custom/use-transfer-meter'
// <<< fileTransfer:end

const QR_CODE_SIZE = 128

export default function Uploader({
  files,
  password,
  onStop,
  request,
}: {
  files: UploadedFile[]
  password: string
  onStop: () => void
  request?: typeof fetch
}): JSX.Element {
  const { peer, stop } = useWebRTCPeer()
  const { isLoading, error, longURL, shortURL } = useUploaderChannel(
    peer.id,
    undefined,
    request,
  )
  const connections = useUploaderConnections(peer, files, password)

  const handleStop = useCallback(() => {
    stop()
    onStop()
  }, [stop, onStop])

  const activeDownloaders = connections.filter(
    (conn) => conn.status === UploaderConnectionStatus.Uploading,
  ).length
  // >>> fileTransfer:begin — transfer stats
  const uploadBytes = connections.reduce(
    (sum, conn) => sum + (conn.acknowledgedBytes ?? 0),
    0,
  )
  const meter = useTransferMeter(uploadBytes, activeDownloaders > 0)
  // <<< fileTransfer:end

  useEffect(() => {
    setRotating(activeDownloaders > 0)
  }, [activeDownloaders])

  if (error) {
    return <ErrorMessage message={error.message} />
  }

  if (isLoading || !longURL || !shortURL) {
    return <Loading text="正在创建传输通道…" />
  }

  return (
    <>
      <div className="flex w-full items-center">
        <div className="flex-none mr-4 bg-white p-2">
          <QRCode value={shortURL} size={QR_CODE_SIZE} />
        </div>
        <div className="flex-auto flex flex-col justify-center space-y-2">
          <CopyableInput id="copyable-input-long-url" label="完整链接" value={longURL} />
          <CopyableInput id="copyable-input-short-url" label="短链接" value={shortURL} />
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-stone-200 dark:border-stone-700 w-full">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-semibold text-stone-400 dark:text-stone-200">
            正在下载 {activeDownloaders} 人 · 共 {connections.length} 个连接
          </h2>
          <StopButton onClick={handleStop} />
        </div>
        {connections.map((conn, i) => (
          <ConnectionListItem key={i} conn={conn} />
        ))}
      </div>
      {/* fileTransfer:begin — transfer stats */}
      <div className="mt-4 w-full">
        <TransferStats label="上传速度 / 总流量" meter={meter} accent="#0d9488" />
      </div>
      {/* fileTransfer:end */}
    </>
  )
}
