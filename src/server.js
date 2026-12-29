const app = require('./app');
const { env } = require('./config/env');
const { prisma } = require('./config/prisma');

const server = app.listen(env.PORT, () => {
  console.log(`Server API berjalan di http://localhost:${env.PORT}/api/v1`);
  console.log(`Dokumentasi Swagger tersedia di http://localhost:${env.PORT}/api/docs`);
});

async function shutdown(signal) {
  console.log(`Menerima sinyal ${signal}, menutup server dengan aman...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
