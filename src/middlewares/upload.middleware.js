const multer = require('multer');
const { FILE_LIMITS } = require('../constants/storage');

const memoryStorage = multer.memoryStorage();

const uploadSingleImage = multer({
  storage: memoryStorage,
  limits: {
    fileSize: FILE_LIMITS.IMAGE_MAX_BYTES,
    files: 1,
  },
}).single('file');

const uploadMultipleImages = multer({
  storage: memoryStorage,
  limits: {
    fileSize: FILE_LIMITS.IMAGE_MAX_BYTES,
    files: 10,
  },
}).array('files', 10);

const uploadDocument = multer({
  storage: memoryStorage,
  limits: {
    fileSize: FILE_LIMITS.PDF_MAX_BYTES,
    files: 1,
  },
}).single('file');

const uploadAchievementMedia = multer({
  storage: memoryStorage,
  limits: {
    fileSize: FILE_LIMITS.PDF_MAX_BYTES,
    files: 1,
  },
}).single('file');

module.exports = {
  uploadSingleImage,
  uploadMultipleImages,
  uploadDocument,
  uploadAchievementMedia,
};
