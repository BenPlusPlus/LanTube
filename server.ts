import { serve } from 'remix/node-fetch-server'

import { listenHost } from './app/config.ts'
import { db } from './app/db.ts'
import { getPerson } from './app/data/household.ts'
import { prepareHost } from './app/host.ts'
import { stopRenditions } from './app/data/renditions.ts'
import { router } from './app/router.ts'

const port = process.env.PORT ? Number.parseInt(process.env.PORT, 10) : 44100
const host = listenHost()
const hmrProxyPort = process.env.HMR_PROXY_PORT
  ? Number.parseInt(process.env.HMR_PROXY_PORT, 10)
  : null
const isHmr = process.env.REMIX_NODE_HMR === '1'

try {
  await prepareHost()
} catch (error) {
  console.error(error)
  await db.close().catch(() => {})
  process.exit(1)
}

if (process.env.NODE_ENV === 'test') {
  let ruth = getPerson('ruth')
  if (ruth) ruth.isParent = true
  let mia = getPerson('mia')
  if (mia) mia.isAdmin = true
  let tomas = getPerson('tomas')
  if (tomas) tomas.isAdmin = true
}

const server = await serve({ port, hostname: host, trustProxy: isHmr, fetch: router.fetch })

if (isHmr) {
  let nodeHmr = await import('remix/node-hmr/runtime')
  nodeHmr.emitServerReady()
}

console.log(`Server listening on http://${host ?? 'localhost'}:${hmrProxyPort ?? server.port}`)

/** Under the 10 seconds Docker waits before it kills the container. */
const DRAIN_MS = 7_000

let shuttingDown = false

/** Saves and uploads under way get a moment to finish; a second signal, or development, doesn't wait. */
async function shutdown() {
  if (shuttingDown) {
    await server.stop(true)
    return
  }

  shuttingDown = true
  stopRenditions()
  if (process.env.NODE_ENV === 'production') {
    let timeout = setTimeout(() => void server.stop(true), DRAIN_MS)
    await server.stop()
    clearTimeout(timeout)
  } else {
    await server.stop(true)
  }
  await db.close().catch(() => {})
  process.exit(0)
}

process.on('SIGINT', () => void shutdown())
process.on('SIGTERM', () => void shutdown())
