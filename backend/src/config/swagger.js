import swaggerJsdoc from 'swagger-jsdoc'

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Visban AIC REST API',
      version: '2.0.0',
      description:
        'RESTful API Visit Indonesia (Bandung) dengan Prisma PostgreSQL, JWT Auth, Swagger OpenAPI, dan Integrasi Groq LLM.',
    },
    servers: [{ url: '/', description: 'Server aktif' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        RegisterInput: {
          type: 'object',
          required: ['nama', 'email', 'password'],
          properties: {
            nama: { type: 'string', example: 'Budi Santoso' },
            email: { type: 'string', format: 'email', example: 'budi@example.com' },
            password: { type: 'string', minLength: 6, example: 'Rahasia123' },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'wisatawan@visban.id' },
            password: { type: 'string', example: 'User123!' },
          },
        },
        RencanaInput: {
          type: 'object',
          required: ['jenis', 'destinasiId', 'destinasi', 'nama', 'email', 'noHp', 'tanggal', 'jumlah'],
          properties: {
            jenis: { type: 'string', enum: ['gunung', 'pantai'] },
            destinasiId: { type: 'integer', example: 1 },
            destinasi: { type: 'string', example: 'Gunung Manglayang' },
            nama: { type: 'string', example: 'Budi Santoso' },
            email: { type: 'string', example: 'budi@example.com' },
            noHp: { type: 'string', example: '081234567890' },
            tanggal: { type: 'string', example: '2026-12-20' },
            jumlah: { type: 'integer', example: 4 },
            catatan: { type: 'string', example: 'Berangkat pagi pukul 06.00' },
          },
        },
        AiRekomendasiInput: {
          type: 'object',
          required: ['minat'],
          properties: {
            jenis: { type: 'string', enum: ['semua', 'gunung', 'pantai'], default: 'semua' },
            durasiHari: { type: 'integer', minimum: 1, maximum: 7, default: 2 },
            tingkat: { type: 'string', enum: ['semua', 'mudah', 'sedang', 'sulit'], default: 'semua' },
            jumlahOrang: { type: 'integer', minimum: 1, maximum: 20, default: 2 },
            minat: { type: 'string', example: 'Ingin melihat sunrise dan camping santai bersama teman' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js', './src/app.js'],
}

export const swaggerSpec = swaggerJsdoc(options)

