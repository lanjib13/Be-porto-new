const { z } = require('zod');

const createSocialLinkSchema = z.object({
  platform: z.string().trim().min(1, 'Platform wajib diisi').max(60),
  url: z.string().trim().url('URL social media tidak valid'),
  sortOrder: z.number().int().min(0).optional().default(0),
});

const updateSocialLinkSchema = createSocialLinkSchema.partial();

const createSkillSchema = z.object({
  name: z.string().trim().min(1, 'Nama skill wajib diisi').max(80),
  category: z.string().trim().min(1, 'Kategori wajib diisi').max(80),
  icon: z.string().trim().max(100).optional().nullable().or(z.literal('')),
  sortOrder: z.number().int().min(0).optional().default(0),
});

const updateSkillSchema = createSkillSchema.partial();

const createTechnologySchema = z.object({
  name: z.string().trim().min(1, 'Nama teknologi wajib diisi').max(80),
  slug: z.string().trim().max(100).optional(),
  icon: z.string().trim().max(100).optional().nullable().or(z.literal('')),
});

const updateTechnologySchema = createTechnologySchema.partial();

module.exports = {
  createSocialLinkSchema,
  updateSocialLinkSchema,
  createSkillSchema,
  updateSkillSchema,
  createTechnologySchema,
  updateTechnologySchema,
};
