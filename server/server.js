import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { existsSync, promises as fs } from 'node:fs'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataFile = join(root, 'server', 'data', 'plates.json')
const dist = join(root, 'dist')
const port = Number(process.env.PORT || 3001)
const adminUser = process.env.ADMIN_USERNAME || 'admin'
const adminPassword = process.env.ADMIN_PASSWORD || 'houry2026'
const sessions = new Set()
const eventClients = new Set()

const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.png':'image/png', '.svg':'image/svg+xml', '.json':'application/json' }
const respond = (res, status, body, type = 'application/json') => { res.writeHead(status, { 'Content-Type': type }); res.end(type === 'application/json' ? JSON.stringify(body) : body) }
const readPlates = async () => JSON.parse(await fs.readFile(dataFile, 'utf8'))
const writePlates = async plates => { const temp = `${dataFile}.tmp`; await fs.writeFile(temp, JSON.stringify(plates, null, 2)); await fs.rename(temp, dataFile) }
const body = req => new Promise((resolve, reject) => { let data=''; req.on('data', chunk => { data += chunk; if (data.length > 20_000_000) reject(new Error('Request too large')) }); req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}) } catch { reject(new Error('Invalid JSON')) } }); req.on('error', reject) })
const authorized = req => sessions.has(req.headers.authorization?.replace('Bearer ', ''))
const notifyChange = () => eventClients.forEach(client => client.write('event: plates\ndata: updated\n\n'))

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`)
    if (url.pathname === '/api/login' && req.method === 'POST') {
      const credentials = await body(req)
      if (credentials.username !== adminUser || credentials.password !== adminPassword) return respond(res, 401, { error:'Invalid username or password' })
      const token = randomBytes(32).toString('hex'); sessions.add(token); return respond(res, 200, { token })
    }
    if (url.pathname === '/api/plates' && req.method === 'GET') return respond(res, 200, await readPlates())
    if (url.pathname === '/api/events' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type':'text/event-stream', 'Cache-Control':'no-cache', Connection:'keep-alive' })
      res.write('event: connected\ndata: ready\n\n'); eventClients.add(res)
      req.on('close', () => eventClients.delete(res)); return
    }
    if (url.pathname === '/api/plates' && req.method === 'POST') {
      if (!authorized(req)) return respond(res, 401, { error:'Unauthorized' })
      const input = await body(req); const plates = await readPlates()
      const number = String(input.number || '').trim(); const code = String(input.code || '').trim().toUpperCase(); const price = Number(input.price)
      if (!number || !code || !Number.isFinite(price) || price < 0) return respond(res, 400, { error:'Number, code, and valid price are required' })
      const plate = { id: Date.now(), number, code, category:'Custom', price, digits:number.replace(/\s/g,'').length, featured:false, status:'available' }
      plates.push(plate); await writePlates(plates); notifyChange(); return respond(res, 201, plate)
    }
    const match = url.pathname.match(/^\/api\/plates\/(\d+)$/)
    if (match && req.method === 'PATCH') {
      if (!authorized(req)) return respond(res, 401, { error:'Unauthorized' })
      const input = await body(req); const plates = await readPlates(); const plate = plates.find(item => item.id === Number(match[1]))
      if (!plate) return respond(res, 404, { error:'Plate not found' })
      if (input.status === 'sold' || input.status === 'available') plate.status = input.status
      if (input.number !== undefined) plate.number = String(input.number).trim()
      if (input.code !== undefined) plate.code = String(input.code).trim().toUpperCase()
      if (input.price !== undefined) plate.price = Number(input.price)
      if (!plate.number || !plate.code || !Number.isFinite(plate.price) || plate.price < 0) return respond(res, 400, { error:'Number, code, and valid price are required' })
      plate.digits = plate.number.replace(/\s/g,'').length
      await writePlates(plates); notifyChange(); return respond(res, 200, plate)
    }
    if (match && req.method === 'DELETE') {
      if (!authorized(req)) return respond(res, 401, { error:'Unauthorized' })
      const plates = await readPlates(); const next = plates.filter(item => item.id !== Number(match[1]))
      if (next.length === plates.length) return respond(res, 404, { error:'Plate not found' })
      await writePlates(next); notifyChange(); return respond(res, 200, { deleted:true })
    }
    if (req.method === 'GET' && existsSync(dist)) {
      let file = join(dist, url.pathname === '/' ? 'index.html' : url.pathname)
      if (!existsSync(file) || !extname(file)) file = join(dist, 'index.html')
      if (existsSync(file)) return respond(res, 200, await fs.readFile(file), types[extname(file)] || 'application/octet-stream')
    }
    respond(res, 404, { error:'Not found' })
  } catch (error) { respond(res, 500, { error:error.message }) }
})

server.listen(port, () => console.log(`HOURY server running on http://localhost:${port}`))
