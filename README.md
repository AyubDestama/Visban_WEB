# Visban AIC – Visit Indonesia (Bandung)

Aplikasi full-stack wisata alam Bandung Raya dan pesisir selatan Jawa Barat sesuai spesifikasi Tugas Besar II Perancangan dan Pemrograman Web.

## Arsitektur & Teknologi
- **Frontend**: React 19 + Vite 6 + React Router 7 (`frontend/`)
- **Backend**: Node.js + Express.js + Prisma ORM (`backend/`)
- **Database**: PostgreSQL (Neon hosted)
- **Auth & Security**: JWT (`Bearer`), `bcryptjs`, `helmet`, `express-rate-limit`, `cors`, validasi DTO & sanitasi input (`zod`)
- **AI / LLM**: Groq API (`groq-sdk`, default model `openai/gpt-oss-20b`)
- **API Docs**: Swagger / OpenAPI (`/api/docs`)
- **Testing**: Vitest + Supertest
- **Deployment**: Neon PostgreSQL + Render (Backend) + Vercel (Frontend)

## Setup Lokal

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Isi DATABASE_URL (Neon), JWT_SECRET, dan GROQ_API_KEY di backend/.env
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```
- API berjalan di `http://localhost:3000`
- Dokumentasi Swagger tersedia di `http://localhost:3000/api/docs`
- Akun demo hasil seed:
  - User: `wisatawan@visban.id` / `User123!`
  - Admin: `admin@visban.id` / `Admin123!`

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
- Frontend berjalan di `http://localhost:5173` (proxy `/api` ke `http://localhost:3000`).

## Menjalankan Pengujian (Vitest)
```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```

## Panduan Deployment
1. **Database (Neon)**: buat project PostgreSQL di Neon, salin connection string (`?sslmode=require`) ke `DATABASE_URL`.
2. **Backend (Render Web Service)**:
   - Gunakan konfigurasi pada `render.yaml` atau atur Root Directory `backend`.
   - Build Command: `npm install && npx prisma generate && npx prisma migrate deploy`
   - Start Command: `npm start`
   - Environment Variables: `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN` (URL Vercel), `GROQ_API_KEY`, `GROQ_MODEL`.
   - Setelah deploy pertama, jalankan seed sekali (`npm run prisma:seed`) via Render Shell atau lokal ke DB Neon.
3. **Frontend (Vercel)**:
   - Atur Root Directory ke `frontend` (sudah dilengkapi `frontend/vercel.json`).
   - Environment Variable: `VITE_API_URL=https://<url-render-anda>.onrender.com`.
