const { prisma } = require('../config/prisma');

const GalleryRepository = {
  findAll() {
    return prisma.galleryItem.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        imageUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },

  findById(id) {
    return prisma.galleryItem.findUnique({ where: { id } });
  },

  create(data) {
    return prisma.galleryItem.create({
      data,
      select: {
        id: true,
        title: true,
        description: true,
        imageUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },

  update(id, data) {
    return prisma.galleryItem.update({
      where: { id },
      data,
      select: {
        id: true,
        title: true,
        description: true,
        imageUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },

  updateImage(id, imageUrl, imagePath) {
    return prisma.galleryItem.update({
      where: { id },
      data: { imageUrl, imagePath },
      select: {
        id: true,
        title: true,
        description: true,
        imageUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },

  delete(id) {
    return prisma.galleryItem.delete({ where: { id } });
  },
};

module.exports = { GalleryRepository };
