import { beforeEach, describe, expect, it, vi } from 'vitest'
import request from 'supertest'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const store = {
  users: [],
  gunung: [],
  pantai: [],
  rencana: [],
  nextId: { user: 1, gunung: 2, pantai: 2, rencana: 1 },
}

vi.mock('../src/config/prisma.js', () => {
  const matchText = (val, cond) => {
    if (!cond) return true
    if (typeof cond === 'string') return val === cond
    if (cond.contains) return val.toLowerCase().includes(cond.contains.toLowerCase())
    if (cond.equals) return val.toLowerCase() === cond.equals.toLowerCase()
    return true
  }

  const filterList = (list, where = {}) =>
    list.filter((item) => {
      if (where.userId !== undefined && item.userId !== where.userId) return false
      if (where.jenis !== undefined && item.jenis !== where.jenis) return false
      if (where.tingkat !== undefined && item.tingkat !== where.tingkat) return false
      if (where.jarak?.lte !== undefined && item.jarak > where.jarak.lte) return false
      if (where.kabupaten && !matchText(item.kabupaten, where.kabupaten)) return false
      if (where.OR) {
        const hit = where.OR.some((clause) =>
          Object.entries(clause).every(([k, cond]) => matchText(item[k] || '', cond)),
        )
        if (!hit) return false
      }
      return true
    })

  return {
    default: {
      user: {
        findUnique: vi.fn(async ({ where }) =>
          store.users.find((u) => (where.email ? u.email === where.email : u.id === where.id)) || null,
        ),
        create: vi.fn(async ({ data }) => {
          const created = { id: store.nextId.user++, createdAt: new Date(), updatedAt: new Date(), ...data }
          store.users.push(created)
          return created
        }),
      },
      gunung: {
        findMany: vi.fn(async ({ where, skip = 0, take = 50 } = {}) =>
          filterList(store.gunung, where).slice(skip, skip + take),
        ),
        count: vi.fn(async ({ where } = {}) => filterList(store.gunung, where).length),
        findUnique: vi.fn(async ({ where }) => store.gunung.find((g) => g.id === where.id) || null),
        create: vi.fn(async ({ data }) => {
          const created = { id: store.nextId.gunung++, ...data }
          store.gunung.push(created)
          return created
        }),
        update: vi.fn(async ({ where, data }) => {
          const idx = store.gunung.findIndex((g) => g.id === where.id)
          if (idx === -1) throw { code: 'P2025' }
          store.gunung[idx] = { ...store.gunung[idx], ...data }
          return store.gunung[idx]
        }),
        delete: vi.fn(async ({ where }) => {
          const idx = store.gunung.findIndex((g) => g.id === where.id)
          if (idx === -1) throw { code: 'P2025' }
          return store.gunung.splice(idx, 1)[0]
        }),
      },
      pantai: {
        findMany: vi.fn(async ({ where, skip = 0, take = 50 } = {}) =>
          filterList(store.pantai, where).slice(skip, skip + take),
        ),
        count: vi.fn(async ({ where } = {}) => filterList(store.pantai, where).length),
        findUnique: vi.fn(async ({ where }) => store.pantai.find((p) => p.id === where.id) || null),
        create: vi.fn(async ({ data }) => {
          const created = { id: store.nextId.pantai++, ...data }
          store.pantai.push(created)
          return created
        }),
        update: vi.fn(async ({ where, data }) => {
          const idx = store.pantai.findIndex((p) => p.id === where.id)
          if (idx === -1) throw { code: 'P2025' }
          store.pantai[idx] = { ...store.pantai[idx], ...data }
          return store.pantai[idx]
        }),
        delete: vi.fn(async ({ where }) => {
          const idx = store.pantai.findIndex((p) => p.id === where.id)
          if (idx === -1) throw { code: 'P2025' }
          return store.pantai.splice(idx, 1)[0]
        }),
      },
      rencanaKunjungan: {
        findMany: vi.fn(async ({ where, skip = 0, take = 20 } = {}) =>
          filterList(store.rencana, where).slice(skip, skip + take),
        ),
        count: vi.fn(async ({ where } = {}) => filterList(store.rencana, where).length),
        findUnique: vi.fn(async ({ where }) => store.rencana.find((r) => r.id === where.id) || null),
        create: vi.fn(async ({ data }) => {
          const created = { id: store.nextId.rencana++, createdAt: new Date(), updatedAt: new Date(), ...data }
          store.rencana.push(created)
          return created
        }),
        update: vi.fn(async ({ where, data }) => {
          const idx = store.rencana.findIndex((r) => r.id === where.id)
          if (idx === -1) throw { code: 'P2025' }
          store.rencana[idx] = { ...store.rencana[idx], ...data }
          return store.rencana[idx]
        }),
        delete: vi.fn(async ({ where }) => {
          const idx = store.rencana.findIndex((r) => r.id === where.id)
          if (idx === -1) throw { code: 'P2025' }
          return store.rencana.splice(idx, 1)[0]
        }),
      },
    },
  }
})

import app from '../src/app.js'
import { env } from '../src/config/env.js'

describe('Visban REST API Integration Tests', () => {
  beforeEach(async () => {
    store.users = [
      {
        id: 1,
        nama: 'Admin Visban',
        email: 'admin@visban.id',
        passwordHash: await bcrypt.hash('Admin123!', 10),
        role: 'ADMIN',
        createdAt: new Date(),
      },
    ]
    store.gunung = [
      {
        id: 1,
        nama: 'Gunung Manglayang',
        lokasi: 'Bandung / Sumedang',
        ketinggian: 1818,
        jarak: 25,
        tingkat: 'mudah',
        lat: -6.8806,
        lon: 107.7336,
        deskripsi: 'Gunung populer untuk pendakian pemula di timur Bandung.',
      },
    ]
    store.pantai = [
      {
        id: 1,
        nama: 'Pantai Sayang Heulang',
        lokasi: 'Pameungpeuk, Garut',
        kabupaten: 'garut',
        jarak: 145,
        keunggulan: 'Hamparan pasir dan karang',
        lat: -7.6592,
        lon: 107.7144,
        deskripsi: 'Pantai selatan Garut dengan hamparan pasir dan karang.',
      },
    ]
    store.rencana = []
    store.nextId = { user: 2, gunung: 2, pantai: 2, rencana: 1 }
  })

  it('GET /api/health dan /api/docs.json mengembalikan status 200 beserta header keamanan', async () => {
    const health = await request(app).get('/api/health')
    expect(health.status).toBe(200)
    expect(health.body.status).toBe('ok')
    expect(health.headers['x-content-type-options']).toBe('nosniff')

    const docs = await request(app).get('/api/docs.json')
    expect(docs.status).toBe(200)
    expect(docs.body.openapi).toBe('3.0.3')
  })

  it('alur register, login, dan proteksi /api/auth/me berjalan benar', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      nama: '<b>Siti</b>',
      email: 'siti@example.com',
      password: 'Password123',
    })
    expect(reg.status).toBe(201)
    expect(reg.body.user.nama).toBe('Siti')
    expect(reg.body.user.passwordHash).toBeUndefined()
    expect(reg.body.token).toBeTruthy()

    const dup = await request(app).post('/api/auth/register').send({
      nama: 'Siti Lagi',
      email: 'siti@example.com',
      password: 'Password123',
    })
    expect(dup.status).toBe(409)

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'siti@example.com',
      password: 'SalahPassword',
    })
    expect(badLogin.status).toBe(401)

    const unauth = await request(app).get('/api/auth/me')
    expect(unauth.status).toBe(401)

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.token}`)
    expect(me.status).toBe(200)
    expect(me.body.user.email).toBe('siti@example.com')
  })

  it('GET /api/gunung mendukung pagination dan POST /api/gunung dibatasi role ADMIN', async () => {
    const list = await request(app).get('/api/gunung?page=1&limit=5')
    expect(list.status).toBe(200)
    expect(list.body.data).toHaveLength(1)
    expect(list.body.meta.total).toBe(1)

    const notFound = await request(app).get('/api/gunung/999')
    expect(notFound.status).toBe(404)

    const userToken = jwt.sign({ sub: 2, email: 'u@test.id', nama: 'User', role: 'USER' }, env.jwtSecret)
    const adminToken = jwt.sign({ sub: 1, email: 'admin@visban.id', nama: 'Admin', role: 'ADMIN' }, env.jwtSecret)

    const forbidden = await request(app)
      .post('/api/gunung')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        nama: 'Gunung Baru',
        lokasi: 'Lembang',
        ketinggian: 2100,
        jarak: 30,
        tingkat: 'sedang',
        lat: -6.8,
        lon: 107.6,
        deskripsi: 'Deskripsi gunung baru yang cukup panjang.',
      })
    expect(forbidden.status).toBe(403)

    const created = await request(app)
      .post('/api/gunung')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        nama: 'Gunung Baru',
        lokasi: 'Lembang',
        ketinggian: 2100,
        jarak: 30,
        tingkat: 'sedang',
        lat: -6.8,
        lon: 107.6,
        deskripsi: 'Deskripsi gunung baru yang cukup panjang.',
      })
    expect(created.status).toBe(201)
    expect(created.body.nama).toBe('Gunung Baru')
  })

  it('CRUD /api/rencana menegakkan kepemilikan user dan sanitasi input', async () => {
    const tokenA = jwt.sign({ sub: 10, email: 'a@test.id', nama: 'User A', role: 'USER' }, env.jwtSecret)
    const tokenB = jwt.sign({ sub: 11, email: 'b@test.id', nama: 'User B', role: 'USER' }, env.jwtSecret)

    const created = await request(app)
      .post('/api/rencana')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        jenis: 'gunung',
        destinasiId: 1,
        destinasi: 'Gunung Manglayang',
        nama: 'User A',
        email: 'a@test.id',
        noHp: '0812-3456-7890',
        tanggal: '2026-12-20',
        jumlah: 4,
        catatan: '<script>x</script>Bawa tenda',
      })
    expect(created.status).toBe(201)
    expect(created.body.catatan).toBe('xBawa tenda')
    expect(created.body.noHp).toBe('081234567890')

    const listA = await request(app).get('/api/rencana').set('Authorization', `Bearer ${tokenA}`)
    expect(listA.status).toBe(200)
    expect(listA.body.data).toHaveLength(1)

    const forbiddenPatch = await request(app)
      .patch(`/api/rencana/${created.body.id}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ jumlah: 6 })
    expect(forbiddenPatch.status).toBe(403)

    const okPatch = await request(app)
      .patch(`/api/rencana/${created.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ jumlah: 6 })
    expect(okPatch.status).toBe(200)
    expect(okPatch.body.jumlah).toBe(6)

    const okDelete = await request(app)
      .delete(`/api/rencana/${created.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
    expect(okDelete.status).toBe(204)
  })

  it('POST /api/ai/rekomendasi memvalidasi input DTO', async () => {
    const bad = await request(app).post('/api/ai/rekomendasi').send({ minat: 'ab' })
    expect(bad.status).toBe(400)
    expect(bad.body.code).toBe('BAD_REQUEST')
  })
})

