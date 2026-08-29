import { PrismaClient } from '@prisma/client';

// Tránh việc khởi tạo quá nhiều connection khi dùng trong môi trường dev của Next.js
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export * from '@prisma/client';
