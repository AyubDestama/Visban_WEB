-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "JenisDestinasi" AS ENUM ('gunung', 'pantai');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Gunung" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "ketinggian" INTEGER NOT NULL,
    "jarak" INTEGER NOT NULL,
    "tingkat" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lon" DOUBLE PRECISION NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Gunung_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pantai" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "kabupaten" TEXT NOT NULL,
    "jarak" INTEGER NOT NULL,
    "keunggulan" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lon" DOUBLE PRECISION NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pantai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RencanaKunjungan" (
    "id" SERIAL NOT NULL,
    "jenis" "JenisDestinasi" NOT NULL,
    "destinasiId" INTEGER NOT NULL,
    "destinasi" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "noHp" TEXT NOT NULL,
    "tanggal" TEXT NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "catatan" TEXT NOT NULL DEFAULT '',
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RencanaKunjungan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Gunung_nama_key" ON "Gunung"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "Pantai_nama_key" ON "Pantai"("nama");

-- CreateIndex
CREATE INDEX "RencanaKunjungan_userId_idx" ON "RencanaKunjungan"("userId");

-- CreateIndex
CREATE INDEX "RencanaKunjungan_jenis_destinasiId_idx" ON "RencanaKunjungan"("jenis", "destinasiId");

-- AddForeignKey
ALTER TABLE "RencanaKunjungan" ADD CONSTRAINT "RencanaKunjungan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
