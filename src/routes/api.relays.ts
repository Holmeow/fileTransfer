import { createFileRoute } from '@tanstack/react-router'
// >>> fileTransfer:begin — relay/STUN status probe config (server-local env only)
import { limitRequest } from '../rate-limit'
import { probeTurnServersFromEnv, relayProbesFromEnv } from '../../custom/server/ice'

export async function GET(): Promise<Response> {
  const limited = await limitRequest('ice')
  if (limited) return limited

  return Response.json(
    { relays: relayProbesFromEnv(), turnStatus: await probeTurnServersFromEnv() },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

export const Route = createFileRoute('/api/relays')({
  server: { handlers: { GET } },
})
// <<< fileTransfer:end
