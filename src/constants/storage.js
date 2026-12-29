const STORAGE_BUCKETS = {
  PROFILE: 'profile',
  DOCUMENTS: 'documents',
  PROJECTS: 'projects',
  ACHIEVEMENTS: 'achievements',
  GALLERY: 'gallery',
  BLOG: 'blog',
};

const FILE_LIMITS = {
  IMAGE_MAX_BYTES: 5 * 1024 * 1024,
  PDF_MAX_BYTES: 10 * 1024 * 1024,
};

const ALLOWED_SETTING_KEYS = [
  'site_name',
  'favicon_url',
  'favicon_path',
  'hero_bg_url',
  'hero_bg_path',
  'seo_title',
  'seo_description',
  'accent_color',
  'lanyard_color',
  'default_theme',
  'privacy_policy_content',
];

const ALLOWED_ACCENT_COLORS = [
  '#FF4D00',
  '#2F5BFF',
  '#C6F432',
  '#0EA5E9',
  '#10B981',
  '#F97316',
];

const ALLOWED_THEMES = ['light', 'dark', 'system'];

module.exports = {
  STORAGE_BUCKETS,
  FILE_LIMITS,
  ALLOWED_SETTING_KEYS,
  ALLOWED_ACCENT_COLORS,
  ALLOWED_THEMES,
};
