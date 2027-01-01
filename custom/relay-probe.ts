// >>> fileTransfer:begin
// Read-only connectivity probes. These create short-lived RTCPeerConnections
// for ICE candidate gathering only; no file bytes are ever sent through them.
import { NETWORK_CHECK_URLS } from './constants'

export type ProbeResult = {
  ok: boolean
  label: string
  detail: string
  ms: number
  address?: string
  kind: 'stun' | 'turn' | 'signal' | 'network'
}

export type RelayConfig = {
  name: string
  kind: 'stun' | 'turn'
  url: string
  username?: string
  credential?: string
}

function parseCandidate(candidate: RTCIceCandidate | null): {
  type: string
  address: string
} {
  if (!candidate) return { type: '', address: '' }
  const line = candidate.candidate || ''
  const typeMatch = line.match(/\styp\s+([a-z]+)/i)
  const type = candidate.type || (typeMatch ? typeMatch[1].toLowerCase() : '')
  const addrMatch = line.match(
    /^candidate:\S+\s+\d+\s+\S+\s+(\d+)\s+([0-9a-f:.]+)\s+\d+\s+typ/i,
  )
  const address = addrMatch ? addrMatch[2] : candidate.address || ''
  return { type, address }
}

export function probeIceServer(
  label: string,
  config: RTCIceServer,
  policy: RTCIceTransportPolicy = 'all',
  wantedType: 'srflx' | 'relay' = 'srflx',
  timeoutMs = 6000,
): Promise<ProbeResult> {
  const t0 = Date.now()
  return new Promise((resolve) => {
    if (typeof RTCPeerConnection !== 'function') {
      resolve({ ok: false, label, detail: '浏览器不支持 WebRTC', ms: 0, kind: config.urls.toString().startsWith('turn') ? 'turn' : 'stun' })
      return
    }
    let pc: RTCPeerConnection | null = null
    let done = false
    const addresses: string[] = []
    let errorText = ''
    const finish = (): void => {
      if (done) return
      done = true
      try { pc?.close() } catch { /* ignore */ }
      const ms = Date.now() - t0
      const ok = addresses.length > 0
      resolve({
        ok,
        label,
        detail: ok
          ? `取得 ${wantedType} 地址 ${addresses.slice(0, 2).join('、')}`
          : errorText || `超时未取得 ${wantedType} 候选`,
        ms,
        address: addresses[0],
        kind: wantedType === 'relay' ? 'turn' : 'stun',
      })
    }
    try {
      pc = new RTCPeerConnection({ iceServers: [config], iceTransportPolicy: policy })
    } catch (e) {
      resolve({ ok: false, label, detail: `地址格式错误：${String(e)}`, ms: 0, kind: wantedType === 'relay' ? 'turn' : 'stun' })
      return
    }
    try { pc.createDataChannel('ft-probe') } catch { /* ignore */ }
    pc.onicecandidate = (e) => {
      const parsed = parseCandidate(e.candidate)
      if (!e.candidate) { finish(); return }
      if (parsed.type === wantedType && parsed.address && !addresses.includes(parsed.address)) {
        addresses.push(parsed.address)
      }
    }
    pc.onicecandidateerror = (e) => {
      errorText = `错误 ${(e as RTCPeerConnectionIceErrorEvent).errorCode || ''} ${(e as RTCPeerConnectionIceErrorEvent).errorText || ''}`
    }
    pc.onicegatheringstatechange = () => {
      if (pc?.iceGatheringState === 'complete') finish()
    }
    setTimeout(finish, timeoutMs)
    pc.createOffer()
      .then((offer) => pc!.setLocalDescription(offer))
      .catch((e) => { errorText = String(e); finish() })
  })
}

export function probeSignal(url: string, timeoutMs = 5000): Promise<ProbeResult> {
  const t0 = Date.now()
  return new Promise((resolve) => {
    const label = '信令服务器'
    if (!/^wss?:\/\//i.test(url)) {
      resolve({ ok: false, label, detail: '信令地址格式错误', ms: 0, kind: 'signal' })
      return
    }
    let ws: WebSocket | null = null
    let done = false
    const finish = (ok: boolean, detail: string): void => {
      if (done) return
      done = true
      try { ws?.close() } catch { /* ignore */ }
      resolve({ ok, label, detail, ms: Date.now() - t0, kind: 'signal' })
    }
    try {
      ws = new WebSocket(url)
      ws.onopen = () => finish(true, 'WebSocket 握手成功')
      ws.onerror = () => finish(false, '无法建立 WebSocket 连接')
      ws.onmessage = () => finish(true, 'WebSocket 握手成功')
    } catch (e) {
      finish(false, String(e))
    }
    setTimeout(() => finish(false, '连接超时'), timeoutMs)
  })
}

async function httpProbe(urls: string[], family: 'v4' | 'v6', timeoutMs = 4500): Promise<string | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const results = await Promise.allSettled(
      urls.map((u) => fetch(u, { mode: 'cors', cache: 'no-store', signal: controller.signal })
        .then((r) => (r.ok ? r.text() : ''))),
    )
    for (const r of results) {
      if (r.status !== 'fulfilled') continue
      const t = String(r.value || '').trim()
      const ok = family === 'v6'
        ? /^[0-9a-f:]+$/i.test(t) && t.includes(':') && t.length <= 45
        : /^\d{1,3}(\.\d{1,3}){3}$/.test(t)
      if (ok) return t
    }
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function detectNetwork(stunUrls: string[]): Promise<ProbeResult[]> {
  const out: ProbeResult[] = []
  out.push({
    ok: typeof RTCPeerConnection === 'function',
    label: 'WebRTC 支持',
    detail: typeof RTCPeerConnection === 'function' ? '可用' : '当前浏览器不支持 WebRTC',
    ms: 0,
    kind: 'network',
  })
  out.push({
    ok: window.isSecureContext,
    label: '安全上下文',
    detail: window.isSecureContext ? 'HTTPS / localhost' : '非安全上下文，流式下载受限',
    ms: 0,
    kind: 'network',
  })
  try {
    const [v4, v6] = await Promise.all([
      httpProbe(NETWORK_CHECK_URLS.v4, 'v4'),
      httpProbe(NETWORK_CHECK_URLS.v6, 'v6'),
    ])
    out.push({ ok: Boolean(v4), label: '公网 IPv4', detail: v4 || '未检测到', ms: 0, address: v4 || undefined, kind: 'network' })
    out.push({ ok: Boolean(v6), label: '公网 IPv6', detail: v6 || '未检测到（跨网直连可能需 TURN）', ms: 0, address: v6 || undefined, kind: 'network' })
  } catch {
    out.push({ ok: false, label: '公网连通性', detail: '探测失败', ms: 0, kind: 'network' })
  }
  for (const url of stunUrls.slice(0, 3)) {
    const r = await probeIceServer(url, { urls: url }, 'all', 'srflx', 5000)
    out.push({ ...r, label: `STUN 映射 · ${url.replace(/^stun:/, '')}` })
  }
  return out
}

export async function probeRelays(relays: RelayConfig[]): Promise<ProbeResult[]> {
  const results: ProbeResult[] = []
  for (const r of relays) {
    if (r.kind === 'turn') {
      results.push(await probeIceServer(
        r.name,
        { urls: r.url, username: r.username || '', credential: r.credential || '' },
        'relay',
        'relay',
        6000,
      ))
    } else {
      results.push(await probeIceServer(
        r.name,
        { urls: r.url },
        'all',
        'srflx',
        6000,
      ))
    }
  }
  return results
}
// <<< fileTransfer:end
