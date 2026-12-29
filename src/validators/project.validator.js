const { ContentStatus } = require('@prisma/client');
const { z } = require('zod');

const publicProjectsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
  search: z.string().trim().optional(),
  technology: z.string().trim().optional(),
  category: z.string().trim().optional(),
});

const adminProjectsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  status: z.nativeEnum(ContentStatus).optional(),
});

const optionalUrl = z
  .string()
  .trim()
  .url('Format URL tidak valid')
  .optional()
  .nullable()
  .or(z.literal(''));

const extraLinkSchema = z.object({
  label: z.string().trim().min(1, 'Label tautan wajib diisi').max(60),
  url: z.string().trim().url('Format URL tautan tidak valid').max(500),
});

const createProjectSchema = z.object({
  title: z.string().trim().min(1, 'Judul proyek wajib diisi').max(150),
  slug: z.string().trim().max(180).optional(),
  summary: z.string().trim().min(1, 'Ringkasan wajib diisi').max(300),
  description: z.string().trim().min(1, 'Deskripsi wajib diisi'),
  category: z.string().trim().max(80).optional().nullable().or(z.literal('')),
  githubUrl: optionalUrl,
  githubFrontendUrl: optionalUrl,
  githubBackendUrl: optionalUrl,
  demoUrl: optionalUrl,
  extraLinks: z.array(extraLinkSchema).max(12).optional().default([]),
  status: z.nativeEnum(ContentStatus).optional().default(ContentStatus.DRAFT),
  isFeatured: z.boolean().optional().default(false),
  sortOrder: z.number().int().min(0).optional().default(0),
  technologyIds: z.array(z.string().uuid('ID teknologi tidak valid')).optional().default([]),
});

const updateProjectSchema = createProjectSchema.partial();

const updateProjectStatusSchema = z.object({
  status: z.nativeEnum(ContentStatus),
});

const updateProjectTechnologiesSchema = z.object({
  technologyIds: z.array(z.string().uuid('ID teknologi tidak valid')),
});

const projectImageParamSchema = z.object({
  id: z.string().uuid('ID proyek tidak valid'),
  imageId: z.string().uuid('ID gambar tidak valid'),
});

module.exports = {
  publicProjectsQuerySchema,
  adminProjectsQuerySchema,
  createProjectSchema,
  updateProjectSchema,
  updateProjectStatusSchema,
  updateProjectTechnologiesSchema,
  projectImageParamSchema,
};
