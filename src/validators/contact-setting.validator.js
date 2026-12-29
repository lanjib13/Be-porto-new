const { MessageStatus } = require('@prisma/client');
const { z } = require('zod');
const {
  ALLOWED_ACCENT_COLORS,
  ALLOWED_SETTING_KEYS,
  ALLOWED_THEMES,
} = require('../constants/storage');

const createContactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(100),
  email: z.string().trim().email('Format email tidak valid').max(150),
  subject: z.string().trim().min(2, 'Subjek minimal 2 karakter').max(200),
  body: z.string().trim().min(10, 'Pesan minimal 10 karakter').max(5000),
  website: z.string().optional(),
});

const adminMessagesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.nativeEnum(MessageStatus).optional(),
});

const updateMessageStatusSchema = z.object({
  status: z.nativeEnum(MessageStatus),
});

const updateSettingsSchema = z
  .object({
    site_name: z.string().trim().min(1).max(100).optional(),
    seo_title: z.string().trim().min(1).max(150).optional(),
    seo_description: z.string().trim().min(1).max(320).optional(),
    accent_color: z.enum(ALLOWED_ACCENT_COLORS).optional(),
    lanyard_color: z
      .string()
      .trim()
      .refine(
        (val) =>
          ['obsidian', 'accent', 'emerald', 'navy', 'maroon', 'violet'].includes(val) ||
          /^#[0-9a-fA-F]{6}$/.test(val),
        'Warna kartu lanyard tidak valid'
      )
      .optional(),
    default_theme: z.enum(ALLOWED_THEMES).optional(),
    privacy_policy_content: z.string().trim().max(20000).optional(),
  })
  .refine(
    (obj) => Object.keys(obj).some((k) => ALLOWED_SETTING_KEYS.includes(k)),
    'Minimal satu pengaturan valid wajib diisi'
  );

module.exports = {
  createContactMessageSchema,
  adminMessagesQuerySchema,
  updateMessageStatusSchema,
  updateSettingsSchema,
};
