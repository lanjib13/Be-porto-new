const { prisma } = require('../config/prisma');

const SettingRepository = {
  findAll() {
    return prisma.siteSetting.findMany();
  },

  findByKey(key) {
    return prisma.siteSetting.findUnique({ where: { key } });
  },

  upsertMany(entries) {
    return prisma.$transaction(
      entries.map((entry) =>
        prisma.siteSetting.upsert({
          where: { key: entry.key },
          update: { value: entry.value },
          create: { key: entry.key, value: entry.value },
        })
      )
    );
  },
};

module.exports = { SettingRepository };
