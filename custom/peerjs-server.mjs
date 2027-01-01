#!/usr/bin/env node
// fileTransfer:begin — loopback-only PeerJS signaling server
// Upstream bin/peerjs.js binds all interfaces; Caddy already reverse-proxies it,
// so expose it on loopback only. Kept in custom/ to avoid upstream merge conflicts.
import express from 'express'
import { ExpressPeerServer } from 'peer'

const host = process.env.FT_PEERJS_BIND || '127.0.0.1'
const port = Number(process.env.FT_PEERJS_LOCAL_PORT || 9000)

const app = express()
const server = app.listen(port, host)
const peerServer = ExpressPeerServer(server, { path: '/filepizza' })

app.use('/peerjs', peerServer)

export default server
// <<< fileTransfer:end
