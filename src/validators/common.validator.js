const { z } = require('zod');

const uuidParamSchema = z.object({
  id: z.string().uuid('ID tidak valid'),
});

const slugParamSchema = z.object({
  slug: z.string().min(1, 'Slug wajib diisi'),
});

const reorderItemsSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().uuid('ID item tidak valid'),
        sortOrder: z.number().int().min(0),
      })
    )
    .min(1, 'Minimal satu item wajib dikirim'),
});

module.exports = {
  uuidParamSchema,
  slugParamSchema,
  reorderItemsSchema,
};
