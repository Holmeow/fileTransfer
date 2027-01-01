import { createFileRoute } from '@tanstack/react-router'
// >>> fileTransfer:begin — STUN-only ICE config (original saved in custom/upstream-original/api.ice.ts)
import { limitRequest } from '../rate-limit'
import { peerSignalingFromEnv, stunServersFromEnv } from '../../custom/server/ice'

export async function POST(): Promise<Response> {
  const limited = await limitRequest('ice')
  if (limited) return limited

  return Response.json({
    ...peerSignalingFromEnv(),
    // STUN only: no turn: / turns: URL is ever handed to the browser.
    iceServers: stunServersFromEnv().map((urls) => ({ urls })),
  })
}

export const Route = createFileRoute('/api/ice')({
  server: { handlers: { POST } },
})
// <<< fileTransfer:end
