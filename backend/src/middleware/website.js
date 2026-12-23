// Delivers the finished frontend in production, so the whole project runs on one address.
import path from 'node:path'
import express, { Router } from 'express'

export function website(folder) {
  const router = Router()

  // Vite writes a new file name when a file in /assets changes, so browsers may keep it for a year
  router.use('/assets', express.static(path.join(folder, 'assets'), { immutable: true, maxAge: '1y' }))
  router.use(express.static(folder, { index: false }))

  // All other addresses are pages of the Vue app, for example /items/5
  router.get('/{*page}', (req, res, next) => {
    const isPage = req.accepts('html') && !/^\/(api|uploads|assets)\//.test(req.path)
    if (!isPage) return next()
    res.set('Cache-Control', 'no-cache').sendFile('index.html', { root: folder })
  })
  return router
}
