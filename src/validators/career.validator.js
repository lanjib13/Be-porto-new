const { z } = require('zod');

const isoDateString = z
  .string()
  .trim()
  .refine((v) => !Number.isNaN(Date.parse(v)), 'Format tanggal tidak valid');

const optionalIsoDateString = z
  .string()
  .trim()
  .refine((v) => v === '' || !Number.isNaN(Date.parse(v)), 'Format tanggal tidak valid')
  .optional()
  .nullable();

const createExperienceSchema = z.object({
  organization: z.string().trim().min(1, 'Organisasi/perusahaan wajib diisi').max(150),
  position: z.string().trim().min(1, 'Posisi wajib diisi').max(150),
  description: z.string().trim().max(5000).optional().nullable().or(z.literal('')),
  startDate: isoDateString,
  endDate: optionalIsoDateString,
  isCurrent: z.boolean().optional().default(false),
});

const updateExperienceSchema = createExperienceSchema.partial();

const createEducationSchema = z.object({
  institution: z.string().trim().min(1, 'Institusi wajib diisi').max(150),
  major: z.string().trim().min(1, 'Jurusan/program studi wajib diisi').max(150),
  description: z.string().trim().max(5000).optional().nullable().or(z.literal('')),
  startDate: isoDateString,
  endDate: optionalIsoDateString,
  isCurrent: z.boolean().optional().default(false),
});

const updateEducationSchema = createEducationSchema.partial();

const createAchievementSchema = z.object({
  title: z.string().trim().min(1, 'Judul prestasi wajib diisi').max(180),
  organizer: z.string().trim().max(150).optional().nullable().or(z.literal('')),
  achievementDate: isoDateString,
  sortOrder: z.number().int().min(0).optional().default(0),
});

const updateAchievementSchema = createAchievementSchema.partial();

module.exports = {
  createExperienceSchema,
  updateExperienceSchema,
  createEducationSchema,
  updateEducationSchema,
  createAchievementSchema,
  updateAchievementSchema,
};
