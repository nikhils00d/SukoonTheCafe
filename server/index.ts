import express from 'express'
import mongoose from 'mongoose'
import { resolve } from 'node:path'
import { existsSync } from 'node:fs'
import { z } from 'zod'
import { collections } from './collections.ts'
import { publicMenu, seed } from '../shared/content.ts'

const config = z.object({
  HOST: z.string().default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4173),
  MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//).optional(),
  LEGACY_TRACKING_URL: z.url({ protocol: /^https$/ }).optional(),
  REQUIRE_DATABASE: z.enum(['true', 'false']).default('false'),
}).parse({
  ...process.env,
  MONGODB_URI: process.env.MONGODB_URI || undefined,
  LEGACY_TRACKING_URL: process.env.LEGACY_TRACKING_URL || undefined,
})
if (config.REQUIRE_DATABASE === 'true' && !config.MONGODB_URI) throw new Error('Set MONGODB_URI')
const database = Boolean(config.MONGODB_URI)
if (config.MONGODB_URI) await mongoose.connect(config.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })

const sources = {
  menu: async () => (database ? await collections.menu.list() : seed.menu).map(publicMenu),
  outlets: async () => database ? collections.outlets.list() : seed.outlets,
  gallery: async () => database ? collections.gallery.list() : seed.gallery,
  settings: async () => {
    const settings = database ? (await collections.settings.list()).find(x => x.key === 'site') : seed.settings
    return settings ? { ...settings, trackingUrl: config.LEGACY_TRACKING_URL ?? settings.trackingUrl } : null
  },
}
const resource = z.enum(['menu', 'outlets', 'gallery', 'settings'])
const app = express()
app.disable('x-powered-by')
app.get('/api/health', (_request, response) => {
  const ready = !database || mongoose.connection.readyState === 1
  response.status(ready ? 200 : 503).json({ ready, source: database ? 'mongodb' : 'seed' })
})
app.get('/api/content', async (_request, response) => {
  const [menu, outlets, gallery, settings] = await Promise.all([
    sources.menu(), sources.outlets(), sources.gallery(), sources.settings(),
  ])
  response.json({ menu, outlets, gallery, settings })
})
app.get('/api/:resource', async (request, response) => {
  const key = resource.safeParse(request.params.resource)
  if (!key.success) return response.status(404).json({ error: 'Unknown content resource' })
  response.json(await sources[key.data]())
})
app.use('/api', (_request, response) => { response.status(404).json({ error: 'Not found' }) })

const dist = resolve('dist')
const preview = existsSync(resolve(dist, 'index.html'))
if (preview) {
  app.use(express.static(dist, { index: false }))
  app.get('/services', (_request, response) => { response.redirect(308, '/about/') })
  const pages = ['/', '/about', '/gallery', '/menu', '/locate-us', '/contact', '/services', '/track-order']
  app.get(/.*/, (request, response) => {
    const path = request.path.replace(/\/$/, '') || '/'
    if (request.path.includes('.')) return response.sendStatus(404)
    response.status(pages.includes(path) ? 200 : 404).sendFile('index.html', { root: dist })
  })
}

const reportError: import('express').ErrorRequestHandler = (_error, _request, response, next) => {
  if (response.headersSent) return next(_error)
  response.status(503).json({ error: 'Content is temporarily unavailable' })
}
app.use(reportError)
app.listen(config.PORT, config.HOST, () => console.info('Sukoon listening on port ' + config.PORT))

