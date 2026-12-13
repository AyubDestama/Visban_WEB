import 'dotenv/config'
import { readFileSync } from 'node:fs'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const gunungData = JSON.parse(readFileSync(new URL('../src/data/gunung.json', import.meta.url), 'utf8'))
const pantaiData = JSON.parse(readFileSync(new URL('../src/data/pantai.json', import.meta.url), 'utf8'))

async function main() {
  for (const item of gunungData) {
    await prisma.gunung.upsert({
      where: { id: item.id },
      update: {
        nama: item.nama,
        lokasi: item.lokasi,
        ketinggian: item.ketinggian,
        jarak: item.jarak,
        tingkat: item.tingkat,
        lat: item.lat,
        lon: item.lon,
        deskripsi: item.deskripsi,
      },
      create: item,
    })
  }

  for (const item of pantaiData) {
    await prisma.pantai.upsert({
      where: { id: item.id },
      update: {
        nama: item.nama,
        lokasi: item.lokasi,
        kabupaten: item.kabupaten,
        jarak: item.jarak,
        keunggulan: item.keunggulan,
        lat: item.lat,
        lon: item.lon,
        deskripsi: item.deskripsi,
      },
      create: item,
    })
  }

  // Pastikan sequence PostgreSQL mengikuti ID maksimum hasil seed
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('"Gunung"', 'id'), COALESCE((SELECT MAX(id) FROM "Gunung"), 1));`,
  )
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('"Pantai"', 'id'), COALESCE((SELECT MAX(id) FROM "Pantai"), 1));`,
  )

  const adminPassword = await bcrypt.hash('Admin123!', 10)
  const userPassword = await bcrypt.hash('User123!', 10)

  await prisma.user.upsert({
    where: { email: 'admin@visban.id' },
    update: {},
    create: {
      nama: 'Admin Visban',
      email: 'admin@visban.id',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  })

  await prisma.user.upsert({
    where: { email: 'wisatawan@visban.id' },
    update: {},
    create: {
      nama: 'Wisatawan Bandung',
      email: 'wisatawan@visban.id',
      passwordHash: userPassword,
      role: 'USER',
    },
  })

  console.log(`Seed selesai: ${gunungData.length} gunung, ${pantaiData.length} pantai, dan 2 akun demo.`)
}

main()
  .catch((err) => {
    console.error('Gagal melakukan seed:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

