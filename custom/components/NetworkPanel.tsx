// >>> fileTransfer:begin — relay/server status and local network diagnostics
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

export default function NetworkPanel(): JSX.Element {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [network, setNetwork] = useState<ProbeResult[]>([])
  const [relays, setRelays] = useState<ProbeResult[]>([])
  const [error, setError] = useState('')

  const run = useCallback(async (): Promise<void> => {
    setBusy(true)
    setError('')
    setNetwork([])
    setRelays([])
    try {
      const [iceRes, relayRes] = await Promise.all([
        fetch('/api/ice', { method: 'POST' }),
        fetch('/api/relays'),
      ])
      if (!iceRes.ok) throw new Error('无法获取 ICE 配置')
      const ice = (await iceRes.json()) as IceConfig
      const serverRelays: RelayConfig[] = relayRes.ok
        ? ((await relayRes.json()) as { relays?: RelayConfig[] }).relays || []
        : []
      const publicRelays: RelayConfig[] = PUBLIC_STUN_SERVERS.map((url) => ({
        name: url.replace(/^stun:/, ''),
        kind: 'stun',
        url,
      }))
      const allRelays = [...serverRelays, ...publicRelays]
      const stunForNetwork = allRelays.filter((r) => r.kind === 'stun').map((r) => r.url)
      const scheme = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const port = ice.port || (scheme === 'wss:' ? 443 : 80)
      const signalUrl = `${scheme}//${ice.host}:${port}${ice.path}/peerjs?key=peerjs&id=ft-probe-${Math.random().toString(36).slice(2, 8)}`

      const [net, rel, sig] = await Promise.all([
        detectNetwork(stunForNetwork),
        probeRelays(allRelays),
        probeSignal(signalUrl),
      ])
      setNetwork(net)
      setRelays([sig, ...rel])
    } catch (e) {
      setError(String(e))
    } finally {
      setBusy(false)
    }
  }, [])

  return (
    <>
      <button
        type="button"
        className="fixed right-4 top-4 z-40 px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 shadow-sm hover:bg-stone-100 dark:hover:bg-stone-700"
        onClick={() => setOpen(true)}
      >
        网络与中继检测
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl max-h-[82vh] overflow-y-auto rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-stone-900 dark:text-stone-50">
                网络与中继检测
              </h2>
              <button
                type="button"
                className="text-sm text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
                onClick={() => setOpen(false)}
              >
                关闭
              </button>
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              文件数据仅在双方浏览器之间端到端直连传输，绝不经过中继服务器；
              以下检测只用于判断建连能力与服务器状态，不传输任何文件数据。
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={run}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {busy ? '检测中…' : '开始检测'}
            </button>
            {error && (
              <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
            )}
            {network.length > 0 && (
              <section className="space-y-1">
                <h3 className="text-sm font-medium text-stone-800 dark:text-stone-100">
                  当前网络状态
                </h3>
                <ul>
                  {network.map((r, i) => <StatusRow key={i} r={r} />)}
                </ul>
              </section>
            )}
            {relays.length > 0 && (
              <section className="space-y-1">
                <h3 className="text-sm font-medium text-stone-800 dark:text-stone-100">
                  信令与中继 / STUN 服务器状态
                </h3>
                <ul>
                  {relays.map((r, i) => <StatusRow key={i} r={r} />)}
                </ul>
              </section>
            )}
          </div>
        </div>
      )}
    </>
  )
}
// <<< fileTransfer:end
