// >>> fileTransfer:begin — selectable relay/STUN service profiles
// Security invariant: only stun: URLs are ever returned for ICE configuration.
// TURN relay URLs are never handed to the browser for file transfer, so file
// bytes can never be relayed through any server.
import { PUBLIC_STUN_SERVERS } from './constants'

export type RelayProfile = {
  id: string
  name: string
  description: string
  stunUrls: string[]
  builtin?: boolean
}

type IceConfig = {
  host: string
  port?: number
  path: string
  iceServers: RTCIceServer[]
}

const CUSTOM_KEY = 'ft-custom-relay-profiles'

export function sanitizeStunUrls(urls: string[]): string[] {
  const out: string[] = []
  for (const raw of urls) {
    const u = String(raw || '').trim()
    if (/^stun:/i.test(u) && !out.includes(u)) out.push(u)
  }
  return out
}

export function toIceServers(urls: string[]): RTCIceServer[] {
  return sanitizeStunUrls(urls).map((urls) => ({ urls }))
}

export function loadCustomProfiles(): RelayProfile[] {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string')
      .map((p) => ({
        id: p.id,
        name: String(p.name),
        description: typeof p.description === 'string' ? p.description : '',
        stunUrls: sanitizeStunUrls(Array.isArray(p.stunUrls) ? p.stunUrls : []),
        builtin: false,
      }))
      .filter((p) => p.stunUrls.length > 0)
  } catch {
    return []
  }
}

export function saveCustomProfiles(profiles: RelayProfile[]): void {
  try {
    localStorage.setItem(
      CUSTOM_KEY,
      JSON.stringify(profiles.filter((p) => !p.builtin)),
    )
  } catch {
    // Ignore storage failures (private mode / quota).
  }
}

export function addCustomProfile(input: string): RelayProfile | null {
  // Accept pasted URLs separated by commas or whitespace; reject turn: entries.
  const parts = input.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean)
  const stunUrls = sanitizeStunUrls(parts)
  if (!stunUrls.length) return null
  const label = stunUrls[0].replace(/^stun:/i, '')
  const profile: RelayProfile = {
    id: `custom-${Date.now().toString(36)}`,
    name: label.length > 42 ? label.slice(0, 42) + '…' : label,
    description: stunUrls.join(', '),
    stunUrls,
    builtin: false,
  }
  const all = [...loadCustomProfiles(), profile]
  saveCustomProfiles(all)
  return profile
}

export function removeCustomProfile(id: string): void {
  saveCustomProfiles(loadCustomProfiles().filter((p) => p.id !== id))
}

export async function loadRelayProfiles(): Promise<{
  profiles: RelayProfile[]
  defaultProfile: RelayProfile
}> {
  let defaultStuns: string[] = []
  let signalLabel = '当前服务器'
  try {
    const res = await fetch('/api/ice', { method: 'POST' })
    if (res.ok) {
      const ice = (await res.json()) as IceConfig
      defaultStuns = sanitizeStunUrls(
        (ice.iceServers || []).flatMap((s) =>
          Array.isArray(s.urls) ? s.urls : [s.urls],
        ),
      )
      if (ice.host) signalLabel = ice.host
    }
  } catch {
    // Fall back to public STUN servers below.
  }

  const defaultProfile: RelayProfile = {
    id: 'default',
    name: '自建中继与信令服务（默认）',
    description: defaultStuns.length
      ? `信令 ${signalLabel} · STUN ${defaultStuns.join(', ')}`
      : `信令 ${signalLabel} · 使用默认 STUN`,
    stunUrls: defaultStuns.length ? defaultStuns : PUBLIC_STUN_SERVERS.slice(0, 2),
    builtin: true,
  }

  const publicProfiles: RelayProfile[] = PUBLIC_STUN_SERVERS.map((url) => ({
    id: `public-${url}`,
    name: url.replace(/^stun:/i, ''),
    description: `公共 STUN · 信令仍使用 ${signalLabel}`,
    stunUrls: [url],
    builtin: true,
  }))

  return {
    profiles: [defaultProfile, ...publicProfiles, ...loadCustomProfiles()],
    defaultProfile,
  }
}
// <<< fileTransfer:end
