// @vitest-environment node
// >>> fileTransfer:begin — STUN-only ICE invariant tests
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST as post } from '../../src/routes/api.ice'

const ice = () => post({ request: new Request('http://example.com/api/ice') })

beforeEach(() => {
  vi.stubEnv('FT_STUN_SERVERS', '')
  vi.stubEnv('FT_PEERJS_HOST', '')
  vi.stubEnv('FT_PEERJS_PORT', '')
  vi.stubEnv('FT_PEERJS_PATH', '')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('/api/ice (fileTransfer STUN-only guard)', () => {
  it('returns only stun: servers and never a turn: URL', async () => {
    const config = await (await ice()).json()
    expect(config.iceServers.length).toBeGreaterThan(0)
    for (const server of config.iceServers) {
      expect(String(server.urls)).toMatch(/^stun:/i)
      expect(String(server.urls)).not.toMatch(/^turns?:/i)
    }
    expect(config).not.toHaveProperty('username')
    expect(config).not.toHaveProperty('credential')
  })

  it('uses configured PeerJS signaling and STUN servers', async () => {
    vi.stubEnv('FT_PEERJS_HOST', 'peers.example.com')
    vi.stubEnv('FT_PEERJS_PORT', '9000')
    vi.stubEnv('FT_PEERJS_PATH', '/filepizza')
    vi.stubEnv('FT_STUN_SERVERS', 'stun:stun.example.com:3478')

    const config = await (await ice()).json()
    expect(config.host).toBe('peers.example.com')
    expect(config.port).toBe(9000)
    expect(config.path).toBe('/filepizza')
    expect(config.iceServers).toEqual([
      { urls: 'stun:stun.example.com:3478' },
    ])
  })

  it('drops turn: URLs even if misconfigured in the environment', async () => {
    vi.stubEnv('FT_STUN_SERVERS', 'stun:stun.example.com:3478, turn:relay.example.com:3478')
    const config = await (await ice()).json()
    expect(config.iceServers).toEqual([
      { urls: 'stun:stun.example.com:3478' },
    ])
    expect(JSON.stringify(config)).not.toMatch(/turn:/i)
  })
})
// <<< fileTransfer:end
