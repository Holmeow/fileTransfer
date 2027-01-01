// >>> fileTransfer:begin — split local network & relay/server diagnostics
import React, { JSX, useCallback, useState } from 'react'
import { PUBLIC_STUN_SERVERS } from '../constants'
import {
  detectNetwork,
  probeRelays,
  probeSignal,
  ProbeResult,
  RelayConfig,
} from '../relay-probe'

type IceConfig = {
  host: string
  port?: number
  path: string
  iceServers: RTCIceServer[]
}

type PanelMode = 'network' | 'relay'

function StatusRow({ r }: { r: ProbeResult }): JSX.Element {
  return (
    <li className="flex items-start gap-2 text-xs py-1 border-b border-stone-200 dark:border-stone-800 last:border-0">
      <span className={r.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
        {r.ok ? '✓' : '✗'}
      </span>
      <span className="flex-1 min-w-0 text-stone-700 dark:text-stone-200 break-all">
        {r.label}
        <span className="block text-[11px] text-stone-500 dark:text-stone-400">
          {r.detail}{r.ms > 0 ? ` · ${r.ms} ms` : ''}
        </span>
      </span>
    </li>
  )
}

async function loadServerConfig(): Promise<{
  ice: IceConfig
  serverRelays: RelayConfig[]
  turnStatus: Array<{ name: string; url: string; ok: boolean; ms: number; address?: string }>
}> {
  const [iceRes, relayRes] = await Promise.all([
    fetch('/api/ice', { method: 'POST' }),
    fetch('/api/relays'),
  ])
  if (!iceRes.ok) throw new Error('无法获取 ICE 配置')
  const ice = (await iceRes.json()) as IceConfig
  const body = relayRes.ok
    ? ((await relayRes.json()) as {
        relays?: RelayConfig[]
        turnStatus?: Array<{ name: string; url: string; ok: boolean; ms: number; address?: string }>
      })
    : {}
  return {
    ice,
    serverRelays: (body.relays || []).filter((r) => r.kind === 'stun'),
    turnStatus: body.turnStatus || [],
  }
}

function signalProbeUrl(ice: IceConfig): string {
  const scheme = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const port = ice.port || (scheme === 'wss:' ? 443 : 80)
  return `${scheme}//${ice.host}:${port}${ice.path}/peerjs?key=peerjs&id=ft-probe-${Math.random().toString(36).slice(2, 8)}`
}

function publicStunConfigs(): RelayConfig[] {
  return PUBLIC_STUN_SERVERS.map((url) => ({
    name: url.replace(/^stun:/, ''),
    kind: 'stun',
    url,
  }))
}

function DiagnosticsButtons(): JSX.Element {
  const [mode, setMode] = useState<PanelMode | null>(null)
  const [busy, setBusy] = useState(false)
  const [results, setResults] = useState<ProbeResult[]>([])
  const [error, setError] = useState('')

  const run = useCallback(async (target: PanelMode): Promise<void> => {
    setMode(target)
    setBusy(true)
    setError('')
    setResults([])
    try {
      if (target === 'network') {
        setResults(await detectNetwork())
      } else {
        const { ice, serverRelays, turnStatus } = await loadServerConfig()
        const seen = new Set<string>()
        const allRelays = [...serverRelays, ...publicStunConfigs()].filter((r) => {
          if (seen.has(r.url)) return false
          seen.add(r.url)
          return true
        })
        const turnRows: ProbeResult[] = turnStatus.map((t) => ({
          ok: t.ok,
          label: t.name,
          detail: t.ok
            ? `服务端可达 · ${t.ms} ms${t.address ? ` · 映射 ${t.address}` : ''}（凭据不对外下发，文件数据不走 TURN）`
            : `服务端 UDP 探测超时 · ${t.ms} ms（凭据不对外下发，文件数据不走 TURN）`,
          ms: t.ms,
          kind: 'turn',
        }))
        const [sig, rel] = await Promise.all([
          probeSignal(signalProbeUrl(ice)),
          probeRelays(allRelays),
        ])
        setResults([sig, ...rel, ...turnRows])
      }
    } catch (e) {
      setError(String(e))
    } finally {
      setBusy(false)
    }
  }, [])

  const title = mode === 'network' ? '当前网络检测' : '中继网络检测'
  const note = mode === 'network'
    ? '检测本机 WebRTC 能力、安全上下文与公网 IPv4/IPv6；不传输任何文件数据。'
    : '检测信令服务器与自建/公共 STUN、TURN 的连通状态及 NAT 映射地址。文件数据仅端到端直连，绝不经过中继转发；TURN 仅用于状态探测。'

  return (
    <>
      <div className="fixed top-4 right-14 z-40 flex gap-2">
        <button
          type="button"
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 shadow-sm hover:bg-stone-100 dark:hover:bg-stone-700"
          onClick={() => void run('network')}
        >
          当前网络检测
        </button>
        <button
          type="button"
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 shadow-sm hover:bg-stone-100 dark:hover:bg-stone-700"
          onClick={() => void run('relay')}
        >
          中继网络检测
        </button>
      </div>
      {mode !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl max-h-[82vh] overflow-y-auto rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-stone-900 dark:text-stone-50">
                {title}
              </h2>
              <button
                type="button"
                className="text-sm text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
                onClick={() => setMode(null)}
              >
                关闭
              </button>
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400">{note}</p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void run(mode)}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {busy ? '检测中…' : '重新检测'}
              </button>
              <button
                type="button"
                onClick={() => void run(mode === 'network' ? 'relay' : 'network')}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200"
              >
                切换到{mode === 'network' ? '中继网络检测' : '当前网络检测'}
              </button>
            </div>
            {error && (
              <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
            )}
            {results.length > 0 && (
              <section className="space-y-1">
                <h3 className="text-sm font-medium text-stone-800 dark:text-stone-100">
                  {title}结果
                </h3>
                <ul>
                  {results.map((r, i) => <StatusRow key={i} r={r} />)}
                </ul>
              </section>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export default DiagnosticsButtons
// <<< fileTransfer:end
