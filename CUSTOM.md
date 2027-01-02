# fileTransfer customization layer

This repository is a fork of `kern/filepizza` (v2.0.2, BSD-3-Clause). All local
changes are kept in a thin, clearly marked overlay so future upstream syncs stay
low-risk.

## Rules used

1. New code lives in `custom/` (stats, charts, network/relay probes, ICE config helper).
2. Edits to upstream files are wrapped in `// >>> fileTransfer:begin` …
   `// <<< fileTransfer:end` (or `{/* fileTransfer:begin … end */}` in JSX).
3. The original `src/routes/api.ice.ts` and `src/components/Spinner.tsx` are preserved in `custom/upstream-original/`.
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
- `src/routes/__root.tsx` — title/meta/favicon, split network diagnostics hook
- `src/routes/index.tsx` — subtitle branding + relay/STUN profile picker in confirm state
- `src/router.tsx` — optional build-time basepath
- `src/hooks/useUploaderChannel.ts` — share links honor basepath
- `src/components/WebRTCProvider.tsx` — optional ICE server override from selected profile
- `src/routes/download.$.tsx` — page title branding
- `src/components/Wordmark.tsx` — replaced logo
- `src/components/Footer.tsx` — replaced donation footer, kept upstream attribution
- `src/components/Downloader.tsx` — stats hook + render
- `src/components/Uploader.tsx` — stats hook + render
- `src/routes/api.ice.ts` — STUN-only guarded ICE config
- `vite.config.ts` — optional `router.basepath` from `VITE_BASEPATH`
- `src/components/Spinner.tsx` — replaced pizza illustration with shared pizza-style tech artwork
- `src/components/Wordmark.tsx` — new brand wordmark using shared artwork
- `src/components/WebRTCProvider.tsx` — lazy-loads PeerJS to shrink the initial bundle
- `src/hooks/useDownloader.ts`, `src/hooks/useUploaderConnections.ts`, `src/components/ReportTermsViolationButton.tsx` — basepath-aware `/reported` redirect
- `src/hooks/useDownloader.ts` — wraps download sinks in a `fileTransfer` marker
  block to record per-file byte counts and first/last packet timestamps
  (`fileProgressRef` / `taskStartRef` / `taskEndRef`); feeds the timing UI
- `src/components/Downloader.tsx` — renders the overall task timing card above
  the file list and passes per-file timing rows to `UploadFileList`
- `src/components/UploadFileList.tsx` — optional `timings` prop rendering a
  timing line above each file entry
- `README.md` — Chinese documentation (command lines and identifiers left unchanged)
- all `src/components/*`, `src/routes/*`, `src/hooks/useDownloader.ts` — user-visible UI strings localized to Chinese
- `public/favicon.ico`, `public/images/*` — replaced branding assets

## New files

- `custom/base-path.ts` — build-time basepath (`VITE_BASEPATH`, default `/`)
- `custom/constants.ts` — public STUN list, network check endpoints, 5-minute window
- `custom/transfer-stats.ts` — speed / total / peak / 5-minute bucket meter
  (rolling window: `buckets[0]` is the oldest second, the newest sample sits at
  the right edge of the chart; idle seconds roll in as zeros)
- `custom/use-transfer-meter.ts` — React hook for cumulative byte counters
- `custom/components/TransferStats.tsx` — speed, total traffic, 5-minute SVG flow chart
- `custom/transfer-timing.ts` — HH:MM:SS formatting, remaining-time estimate,
  per-file timing views, 1-second wall-clock tick hook
- `custom/components/TransferTiming.tsx` — overall task timing summary card and
  per-file timing line (elapsed/projected total left, remaining right)
- `custom/relay-probe.ts` — read-only STUN/TURN/WebSocket/IPv4/IPv6 probes (parallel)
- `custom/components/NetworkPanel.tsx` — two separate buttons: current network & relay network
- `custom/relay-profiles.ts` — selectable relay/STUN profiles with `stun:`-only guard
- `custom/components/RelayProfilePicker.tsx` — radio (内置/自定义) + select/textfield UI after files are selected
- `custom/peerjs-server.mjs` — loopback-only PeerJS signaling wrapper
- `custom/server/ice.ts` — STUN-only ICE config, env parsing, credential-free server-side TURN UDP status probe
- `custom/components/TransferArtwork.tsx` — single shared SVG artwork (pizza-style tech pattern + bold white reference lines) with unique `useId()` SVG ids
- `src/routes/api.relays.ts` — endpoint returning probe targets (no TURN credentials) plus server-side TURN reachability status

## Subpath deployment (`/fileTransfer`)

Build with `VITE_BASEPATH=/fileTransfer pnpm build` so both TanStack Start's
server routes and client router mount under the subpath. Caddy proxies
`/fileTransfer*` unchanged to the app, rewrites legacy `/api/*` and `/download/*`
to `/fileTransfer{uri}`, serves `/assets/*`, `/images/*`, `/favicon.ico`,
`/stream.html`, `/sw.js`, `/ping` from the app root, and strips `/fileTransfer`
only for PeerJS `/fileTransfer/peerjs*`.

## Security invariant

`src/routes/api.ice.ts` returns only `stun:` entries. `turn:` / `turns:` URLs are
never handed to a PeerJS/WebRTC transfer connection, therefore file data can
never be relayed through any server. The `/api/relays` endpoint exists solely for
read-only status probing in the UI; it never returns TURN `username` / `credential`
to the browser. TURN reachability is checked server-side with an unauthenticated
RFC 5389 STUN Binding Request over UDP (`probeTurnServersFromEnv`), and the browser
only receives `{ ok, ms, address }`. Client probe connections never carry files.
