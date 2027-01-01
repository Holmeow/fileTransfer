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

export function relayProbesFromEnv(): Array<{
  name: string
  kind: 'stun' | 'turn'
  url: string
  username?: string
  credential?: string
}> {
  let raw: unknown = []
  try {
    raw = JSON.parse(process.env.FT_RELAY_PROBES || '[]')
  } catch {
    raw = []
  }
  const list = Array.isArray(raw) ? raw : []
  const out: Array<{
    name: string
    kind: 'stun' | 'turn'
    url: string
    username?: string
    credential?: string
  }> = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const r = item as Record<string, unknown>
    const name = typeof r.name === 'string' ? r.name : ''
    const url = typeof r.url === 'string' ? r.url : ''
    const kind = r.kind === 'turn' ? 'turn' : 'stun'
    if (!name || !url) continue
    if (kind === 'stun' && !/^stun:/i.test(url)) continue
    if (kind === 'turn' && !/^turns?:/i.test(url)) continue
    out.push({
      name,
      kind,
      url,
      username: typeof r.username === 'string' ? r.username : undefined,
      credential: typeof r.credential === 'string' ? r.credential : undefined,
    })
  }
  // Self-hosted STUN entry for status display (address comes from env, never repository).
  for (const url of stunServersFromEnv()) {
    if (PUBLIC_PREFIXES.some((p) => url.startsWith(p))) continue
    out.unshift({ name: `自建 STUN · ${url.replace(/^stun:/, '')}`, kind: 'stun', url })
  }
  return out
}
// <<< fileTransfer:end
