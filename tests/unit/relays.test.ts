// @vitest-environment node
// >>> fileTransfer:begin — ensure /api/relays never exposes TURN credentials
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../../src/routes/api.relays'

const getRelays = () => GET({ request: new Request('http://example.com/api/relays') })

beforeEach(() => {
  vi.stubEnv('FT_RELAY_PROBES', JSON.stringify([
    { name: '自建 TURN', kind: 'turn', url: 'turn:relay.example.com:3478', username: 'secret-user', credential: 'secret-pass' },
    { name: '自建 STUN', kind: 'stun', url: 'stun:stun.example.com:3478' },
  ]))
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('/api/relays', () => {
  it('never returns TURN username or credential to the browser', async () => {
    const body = await (await getRelays()).json()
    const text = JSON.stringify(body)
    expect(text).not.toContain('secret-user')
    expect(text).not.toContain('secret-pass')
    for (const r of body.relays) {
      expect(r).not.toHaveProperty('username')
      expect(r).not.toHaveProperty('credential')
    }
  })

  it('reports server-side TURN status without credentials', async () => {
    const body = await (await getRelays()).json()
    expect(Array.isArray(body.turnStatus)).toBe(true)
    for (const s of body.turnStatus) {
      expect(s).not.toHaveProperty('username')
      expect(s).not.toHaveProperty('credential')
      expect(typeof s.ok).toBe('boolean')
    }
  })
})
// <<< fileTransfer:end
