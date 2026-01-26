// Check for edge/middleware environments
const isEdge = typeof process !== 'undefined' && process.env.NEXT_RUNTIME === 'edge';

let prisma: any = undefined;

if (!isEdge) {
    require('dotenv/config');
    // Only import Prisma/PG in non-edge environments
    const { PrismaClient } = require('@prisma/client');
    const { PrismaPg } = require('@prisma/adapter-pg');
    const connectionString = `${process.env.DATABASE_URL}`;
    const adapter = new PrismaPg({ connectionString });

    const globalForPrisma = globalThis as unknown as {
        prisma: typeof PrismaClient | undefined
    }
    prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });
    if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
} else {
    prisma = undefined;
    // Optionally, throw an error if you want to fail fast:
    // throw new Error('PrismaClient cannot be initialized in Edge/Middleware environments.');
}

export { prisma }
