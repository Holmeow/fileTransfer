// >>> fileTransfer:begin
// Server-side ICE configuration.
// Security invariant: this function NEVER returns a turn: or turns: URL, so a
// browser can never obtain a relayed candidate and file data can never be
// relayed through the server. STUN is used only to discover public addresses.
import { PUBLIC_STUN_SERVERS } from '../constants'

const PUBLIC_PREFIXES = [
  'stun:stun.miwifi.com',
  'stun:stun.chat.bilibili.com',
  'stun:stun.hitv.com',
  'stun:stun.douyucdn.cn',
  'stun:stun.cloudflare.com',
  'stun:global.stun.twilio.com',
  'stun:stun.l.google.com',
]

export function isRelayUrl(url: string): boolean {
  return /^turns?:/i.test(url.trim())
}

export function stunServersFromEnv(): string[] {
  const configured = (process.env.FT_STUN_SERVERS || '')
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  const list = configured.length ? configured : PUBLIC_STUN_SERVERS
  // Hard guard: drop any relay URL even if misconfigured in the environment.
  return [...new Set(list.filter((u) => /^stun:/i.test(u) && !isRelayUrl(u)))]
}

export function peerSignalingFromEnv(): {
  host: string
  port?: number
  path: string
} {
  const host = process.env.FT_PEERJS_HOST || '0.peerjs.com'
  const port = Number(process.env.FT_PEERJS_PORT) || undefined
  const path = process.env.FT_PEERJS_PATH || '/'
  return { host, ...(port ? { port } : {}), path }
}

export type RelayProbeInfo = {
  name: string
  kind: 'stun' | 'turn'
  url: string
}

export type TurnStatusInfo = {
  name: string
  url: string
  ok: boolean
  ms: number
  address?: string
}

function parseRelayProbes(): RelayProbeInfo[] {
  let raw: unknown = []
  try {
    raw = JSON.parse(process.env.FT_RELAY_PROBES || '[]')
  } catch {
    raw = []
  }
  const list = Array.isArray(raw) ? raw : []
  const out: RelayProbeInfo[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const r = item as Record<string, unknown>
    const name = typeof r.name === 'string' ? r.name : ''
    const url = typeof r.url === 'string' ? r.url : ''
    const kind = r.kind === 'turn' ? 'turn' : 'stun'
    if (!name || !url) continue
    if (kind === 'stun' && !/^stun:/i.test(url)) continue
    if (kind === 'turn' && !/^turns?:/i.test(url)) continue
    // Never expose username/credential to the browser.
    out.push({ name, kind, url })
  }
  // Self-hosted STUN entry for status display (address comes from env, never repository).
  for (const url of stunServersFromEnv()) {
    if (PUBLIC_PREFIXES.some((p) => url.startsWith(p))) continue
    out.unshift({ name: `自建 STUN · ${url.replace(/^stun:/, '')}`, kind: 'stun', url })
  }
  return out
}

export function relayProbesFromEnv(): RelayProbeInfo[] {
  return parseRelayProbes()
}

// Server-side, credential-free reachability check for configured TURN hosts.
// Sends a plain RFC 5389 STUN Binding Request over UDP; coturn answers without
// authentication. No TURN credential ever leaves the server.
export async function probeTurnServersFromEnv(): Promise<TurnStatusInfo[]> {
  const targets = parseRelayProbes().filter((r) => r.kind === 'turn')
  if (!targets.length) return []
  const dgram = await import('node:dgram')
  const crypto = await import('node:crypto')

  const bindingRequest = (): Buffer => {
    const buf = Buffer.alloc(20)
    buf.writeUInt16BE(0x0001, 0) // Binding Request
    buf.writeUInt16BE(0, 2)
    buf.writeUInt32BE(0x2112a442, 4) // magic cookie
    crypto.randomBytes(12).copy(buf, 8) // transaction id
    return buf
  }

  const probeOne = (url: string): Promise<{ ok: boolean; ms: number; address?: string }> =>
    new Promise((resolve) => {
      // Non-special schemes (turn:/stun:) are not parsed into host/port by WHATWG URL.
      const match = url.match(/^(?:turns?|stun):([^:?/]+)(?::(\d+))?/i)
      const host = match?.[1] || ''
      const port = Number(match?.[2]) || 3478
      if (!host) {
        resolve({ ok: false, ms: 0 })
        return
      }
      const t0 = Date.now()
      const req = bindingRequest()
      const socket = dgram.createSocket('udp4')
      let done = false
      const finish = (ok: boolean, address?: string): void => {
        if (done) return
        done = true
        try { socket.close() } catch { /* ignore */ }
        resolve({ ok, ms: Date.now() - t0, address })
      }
      socket.once('message', (msg) => {
        if (msg.length >= 20 && msg.readUInt16BE(0) === 0x0101 &&
            msg.readUInt32BE(4) === 0x2112a442 &&
            msg.subarray(8, 20).equals(req.subarray(8, 20))) {
          let address: string | undefined
          let offset = 20
          while (offset + 4 <= msg.length) {
            const attrType = msg.readUInt16BE(offset)
            const attrLen = msg.readUInt16BE(offset + 2)
            const end = offset + 4 + attrLen
            if (end > msg.length) break
            if (attrType === 0x0020 && attrLen >= 8) { // XOR-MAPPED-ADDRESS
              const family = msg[offset + 5]
              if (family === 0x01) {
                const xport = msg.readUInt16BE(offset + 6) ^ 0x2112
                const xip = [
                  msg[offset + 8] ^ 0x21,
                  msg[offset + 9] ^ 0x12,
                  msg[offset + 10] ^ 0xa4,
                  msg[offset + 11] ^ 0x42,
                ].join('.')
                address = `${xip}:${xport}`
              }
              break
            }
            offset = end
          }
          finish(true, address)
        }
      })
      socket.once('error', () => finish(false))
      try {
        socket.send(req, port, host, () => {
          setTimeout(() => finish(false), 2500)
        })
      } catch {
        finish(false)
      }
    })

  const unique = new Map<string, string>()
  for (const t of targets) {
    if (!unique.has(t.url)) unique.set(t.url, t.name)
  }
  const results = await Promise.all(
    [...unique.entries()].map(async ([url, name]) => {
      const r = await probeOne(url)
      return { name, url, ...r }
    }),
  )
  return results
}
// <<< fileTransfer:end
