const { prisma } = require('../config/prisma');

const HERO_SLIDES_KEY = 'hero_slides';

const HeroSlideRepository = {
  async findAll() {
    const row = await prisma.siteSetting.findUnique({
      where: { key: HERO_SLIDES_KEY },
    });
    if (!row || !row.value) return [];

    try {
      const parsed = JSON.parse(row.value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  async saveAll(slides) {
    const payload = JSON.stringify(Array.isArray(slides) ? slides : []);
    await prisma.siteSetting.upsert({
      where: { key: HERO_SLIDES_KEY },
      update: { value: payload },
      create: { key: HERO_SLIDES_KEY, value: payload },
    });
    return slides;
  },
};

module.exports = { HeroSlideRepository, HERO_SLIDES_KEY };
