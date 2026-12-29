const { prisma } = require('../config/prisma');

const PROJECT_LINKS_KEY = 'project_links';

function normalizeExtraLinks(rawLinks) {
  if (!Array.isArray(rawLinks)) return [];
  return rawLinks
    .map((item) => ({
      label: typeof item?.label === 'string' ? item.label.trim() : '',
      url: typeof item?.url === 'string' ? item.url.trim() : '',
    }))
    .filter((item) => item.label.length > 0 && item.url.length > 0);
}

const ProjectLinksRepository = {
  async getMap() {
    const row = await prisma.siteSetting.findUnique({
      where: { key: PROJECT_LINKS_KEY },
    });
    if (!row || !row.value) return {};

    try {
      const parsed = JSON.parse(row.value);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  async saveMap(map) {
    await prisma.siteSetting.upsert({
      where: { key: PROJECT_LINKS_KEY },
      update: { value: JSON.stringify(map) },
      create: { key: PROJECT_LINKS_KEY, value: JSON.stringify(map) },
    });
    return map;
  },

  async getByProjectId(projectId) {
    const map = await this.getMap();
    const entry = map[projectId];
    return {
      githubFrontendUrl: entry?.githubFrontendUrl || null,
      githubBackendUrl: entry?.githubBackendUrl || null,
      extraLinks: normalizeExtraLinks(entry?.extraLinks),
    };
  },

  async upsert(projectId, data) {
    const map = await this.getMap();
    const githubFrontendUrl =
      typeof data.githubFrontendUrl === 'string' && data.githubFrontendUrl.trim()
        ? data.githubFrontendUrl.trim()
        : null;
    const githubBackendUrl =
      typeof data.githubBackendUrl === 'string' && data.githubBackendUrl.trim()
        ? data.githubBackendUrl.trim()
        : null;
    const extraLinks = normalizeExtraLinks(data.extraLinks);

    if (!githubFrontendUrl && !githubBackendUrl && extraLinks.length === 0) {
      delete map[projectId];
    } else {
      map[projectId] = {
        githubFrontendUrl,
        githubBackendUrl,
        extraLinks,
      };
    }

    await this.saveMap(map);
    return { githubFrontendUrl, githubBackendUrl, extraLinks };
  },

  async remove(projectId) {
    const map = await this.getMap();
    if (Object.prototype.hasOwnProperty.call(map, projectId)) {
      delete map[projectId];
      await this.saveMap(map);
    }
  },
};

module.exports = { ProjectLinksRepository, PROJECT_LINKS_KEY };
