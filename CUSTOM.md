# fileTransfer customization layer

This repository is a fork of `kern/filepizza` (v2.0.2, BSD-3-Clause). All local
changes are kept in a thin, clearly marked overlay so future upstream syncs stay
low-risk.

## Rules used

1. New code lives in `custom/` (stats, charts, network/relay probes, ICE config helper).
2. Edits to upstream files are wrapped in `// >>> fileTransfer:begin` …
   `// <<< fileTransfer:end` (or `{/* fileTransfer:begin … end */}` in JSX).
3. The original `src/routes/api.ice.ts` is preserved in `custom/upstream-original/`.
4. No private IP, hostname, relay address, or credential is committed. All
   deployment-specific settings come from the server-local environment file
   (see `.env.example` for placeholders only).

## Upstream sync procedure

```bash
git remote add upstream https://github.com/kern/filepizza.git
git fetch upstream
git merge upstream/main
# Re-check the marked blocks in the files listed below; regenerate routeTree if needed
pnpm build
```

Because upstream changes are merged (not rebased over custom files), any
conflict is confined to the small marked blocks.

## Files touched in upstream

- `package.json` — `name: filetransfer`
- `src/routes/__root.tsx` — title/meta/favicon, network panel hook
- `src/routes/index.tsx` — subtitle branding
- `src/routes/download.$.tsx` — page title branding
- `src/components/Wordmark.tsx` — replaced logo
- `src/components/Footer.tsx` — replaced donation footer, kept upstream attribution
- `src/components/Downloader.tsx` — stats hook + render
- `src/components/Uploader.tsx` — stats hook + render
- `src/routes/api.ice.ts` — STUN-only guarded ICE config
- `public/favicon.ico`, `public/images/*` — replaced branding assets

## New files

- `custom/constants.ts` — public STUN list, network check endpoints, 5-minute window
- `custom/transfer-stats.ts` — speed / total / peak / 5-minute bucket meter
- `custom/use-transfer-meter.ts` — React hook for cumulative byte counters
- `custom/components/TransferStats.tsx` — speed, total traffic, 5-minute SVG flow chart
- `custom/relay-probe.ts` — read-only STUN/TURN/WebSocket/IPv4/IPv6 probes
- `custom/components/NetworkPanel.tsx` — UI for current network and server status
- `custom/server/ice.ts` — STUN-only ICE config & env parsing
- `src/routes/api.relays.ts` — endpoint returning probe targets from server env

## Security invariant

`src/routes/api.ice.ts` returns only `stun:` entries. `turn:` / `turns:` URLs are
never handed to a PeerJS/WebRTC transfer connection, therefore file data can
never be relayed through any server. The `/api/relays` endpoint exists solely for
read-only status probing in the UI; those probe connections never carry files.
