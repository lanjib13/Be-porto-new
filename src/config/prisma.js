const { PrismaClient } = require('@prisma/client');
const { env } = require('./env');

const prisma =
  globalThis.__prismaClient ??
  new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    transactionOptions: {
      maxWait: 10000,
      timeout: 20000,
    },
  });

if (env.NODE_ENV !== 'production') {
  globalThis.__prismaClient = prisma;
}

module.exports = { prisma };
