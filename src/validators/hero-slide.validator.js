const { z } = require('zod');

const booleanPreprocess = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }
  return value;
};

const createHeroSlideSchema = z.object({
  title: z.string().trim().min(2, 'Judul minimal 2 karakter').max(120),
  subtitle: z.string().trim().max(160).optional().nullable(),
  description: z.string().trim().max(600).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.preprocess(booleanPreprocess, z.boolean()).default(true),
});

const updateHeroSlideSchema = z.object({
  title: z.string().trim().min(2, 'Judul minimal 2 karakter').max(120).optional(),
  subtitle: z.string().trim().max(160).optional().nullable(),
  description: z.string().trim().max(600).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).optional(),
  isActive: z.preprocess(booleanPreprocess, z.boolean()).optional(),
});

module.exports = {
  createHeroSlideSchema,
  updateHeroSlideSchema,
};
