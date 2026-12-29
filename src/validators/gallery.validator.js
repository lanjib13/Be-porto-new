const { z } = require('zod');

const createGallerySchema = z.object({
  title: z.string().trim().min(2, 'Judul minimal 2 karakter').max(150),
  description: z.string().trim().max(1000).optional().nullable(),
});

const updateGallerySchema = createGallerySchema.partial();

module.exports = {
  createGallerySchema,
  updateGallerySchema,
};
