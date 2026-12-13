import 'dotenv/config'
import app from './app.js'
import { env } from './config/env.js'

const server = app.listen(env.port, () => {
  console.log(`Backend berjalan di http://localhost:${env.port}`)
  console.log(`Swagger Docs tersedia di http://localhost:${env.port}/api/docs`)
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `Port ${env.port} sudah dipakai oleh proses lain. Tutup proses tersebut atau ubah PORT di .env.`,
    )
    process.exit(1)
  }
  console.error('Gagal menjalankan server:', err)
  process.exit(1)
})
