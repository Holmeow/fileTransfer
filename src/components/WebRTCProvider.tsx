import React, {
  JSX,
  useState,
  useEffect,
  useContext,
  useCallback,
  useMemo,
} from 'react'
import Loading from './Loading'
import type { default as Peer, PeerOptions } from 'peerjs'
import type { DownloadTransport, UploaderTransport } from '../types'
import { ErrorMessage } from './ErrorMessage'

export type { DownloadTransport } from '../types'

type PeerEvents = {
  connection: [UploaderTransport]
  open: [string]
  error: [Error]
}

export interface WebRTCPeer {
  readonly id: string
  connect(
    id: string,
    options?: Parameters<Peer['connect']>[1],
  ): DownloadTransport
  on<Event extends keyof PeerEvents>(
    event: Event,
    listener: (...args: PeerEvents[Event]) => void,
  ): void
  off<Event extends keyof PeerEvents>(
    event: Event,
    listener: (...args: PeerEvents[Event]) => void,
  ): void
  destroy(): void
}

export type WebRTCPeerValue = {
  peer: WebRTCPeer
  stop: () => void
}

const WebRTCContext = React.createContext<WebRTCPeerValue | null>(null)

export const useWebRTCPeer = (): WebRTCPeerValue => {
  const value = useContext(WebRTCContext)
  if (value === null) {
    throw new Error('useWebRTC 必须在 WebRTCProvider 内使用')
  }
  return value
}

export const WEBRTC_UNSUPPORTED_MESSAGE =
  '当前浏览器已禁用或不支持 WebRTC。请启用 WebRTC（Firefox 需将 media.peerconnection.enabled 设为 true）后刷新页面。'

// PeerJS reports a missing WebRTC implementation as a 'browser-incompatible'
// error. Errors it wraps (e.g. an unreachable signalling server) arrive with an
// empty message, so fall back to a description built from the error type.
function describePeerError(error: Error & { type?: string }): string {
  if (error.type === 'browser-incompatible') return WEBRTC_UNSUPPORTED_MESSAGE
  if (error.message) return error.message
  return `无法连接信令服务器（${error.type ?? '未知错误'}）。请检查网络连接后刷新页面。`
}

export function createPeerService(
  request: typeof fetch,
  createPeer: (options: PeerOptions) => WebRTCPeer | Promise<WebRTCPeer>,
  isSupported: () => boolean = () => true,
) {
  let peer: WebRTCPeer | null = null

  return {
    current: () => peer,
    async get(iceServersOverride?: RTCIceServer[]): Promise<WebRTCPeer> {
      if (!peer) {
        if (!isSupported()) throw new Error(WEBRTC_UNSUPPORTED_MESSAGE)
        const response = await request('/api/ice', { method: 'POST' })
        const { host, port, path, iceServers } = await response.json()
        // >>> fileTransfer:begin — user-selected relay/STUN profiles
        const effectiveIceServers =
          iceServersOverride && iceServersOverride.length
            ? iceServersOverride
            : iceServers
        // <<< fileTransfer:end
        console.log('[WebRTCProvider] ICE servers:', effectiveIceServers)
        console.log('[WebRTCProvider] host:', host)
        console.log('[WebRTCProvider] path:', path)
        peer = await createPeer({
          debug: 3,
          host,
          // An explicit undefined would override PeerJS's default port.
          ...(port ? { port } : {}),
          path,
          config: { iceServers: effectiveIceServers },
        })
      }

      const currentPeer = peer
      if (!currentPeer.id) {
        await new Promise<void>((resolve, reject) => {
          const onOpen = (id: string) => {
            console.log('[WebRTCProvider] Peer ID:', id)
            currentPeer.off('open', onOpen)
            currentPeer.off('error', onError)
            resolve()
          }
          // Without this the UI waits forever when the signalling server
          // can't be reached or WebRTC is unavailable.
          const onError = (error: Error) => {
            currentPeer.off('open', onOpen)
            currentPeer.off('error', onError)
            currentPeer.destroy()
            peer = null
            reject(new Error(describePeerError(error)))
          }
          currentPeer.on('open', onOpen)
          currentPeer.on('error', onError)
        })
      }
      return currentPeer
    },
    stop() {
      peer?.destroy()
      peer = null
    },
  }
}

// >>> fileTransfer:begin — lazy-load PeerJS to keep the initial bundle smaller
const browserPeerService = createPeerService(
  (input, init) => fetch(input, init),
  async (options) => {
    const { default: Peer } = await import('peerjs')
    return new Peer(options)
  },
  () => typeof RTCPeerConnection === 'function',
)
// <<< fileTransfer:end

export const WebRTCPeerServiceContext = React.createContext(browserPeerService)

export default function WebRTCPeerProvider({
  children,
  service: serviceOverride,
  // >>> fileTransfer:begin — user-selected relay/STUN profiles
  iceServers,
  // <<< fileTransfer:end
}: {
  children?: React.ReactNode
  service?: ReturnType<typeof createPeerService>
  // >>> fileTransfer:begin — user-selected relay/STUN profiles
  iceServers?: RTCIceServer[]
  // <<< fileTransfer:end
}): JSX.Element {
  const defaultService = useContext(WebRTCPeerServiceContext)
  const service = serviceOverride ?? defaultService
  const [peerValue, setPeerValue] = useState<WebRTCPeer | null>(() =>
    service.current(),
  )
  const [isStopped, setIsStopped] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const stop = useCallback(() => {
    console.log('[WebRTCProvider] Stopping peer')
    service.stop()
    setPeerValue(null)
    setIsStopped(true)
  }, [service])

  useEffect(() => {
    // >>> fileTransfer:begin — user-selected relay/STUN profiles
    service.get(iceServers).then(setPeerValue).catch(setError)
    // <<< fileTransfer:end
  }, [service, iceServers])

  const value = useMemo(() => ({ peer: peerValue!, stop }), [peerValue, stop])

  if (error) {
    return <ErrorMessage message={error.message} />
  }

  if (isStopped) {
    return <></>
  }

  if (!peerValue) {
    return <Loading text="正在初始化 WebRTC 直连…" />
  }

  return (
    <WebRTCContext.Provider value={value}>{children}</WebRTCContext.Provider>
  )
}
