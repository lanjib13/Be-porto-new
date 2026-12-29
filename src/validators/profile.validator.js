const { z } = require('zod');

const updateProfileSchema = z.object({
  name: z.string().trim().min(1, 'Nama wajib diisi').max(120),
  headline: z.string().trim().min(1, 'Headline wajib diisi').max(200),
  bio: z.string().trim().min(1, 'Bio wajib diisi').max(10000),
  email: z.string().trim().email('Email tidak valid').optional().nullable().or(z.literal('')),
  phone: z.string().trim().max(40).optional().nullable().or(z.literal('')),
  location: z.string().trim().max(120).optional().nullable().or(z.literal('')),
});

module.exports = { updateProfileSchema };
