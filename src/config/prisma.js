const { PrismaClient } = require('@prisma/client');
const { env } = require('./env');

const prisma =
  globalThis.__prismaClient ??
  new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (env.NODE_ENV !== 'production') {
  globalThis.__prismaClient = prisma;
}

module.exports = { prisma };
