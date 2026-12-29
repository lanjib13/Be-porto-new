const { Router } = require('express');
const achievementRoutes = require('./achievement.routes');
const authRoutes = require('./auth.routes');
const dashboardRoutes = require('./dashboard.routes');
const educationRoutes = require('./education.routes');
const experienceRoutes = require('./experience.routes');
const galleryRoutes = require('./gallery.routes');
const healthRoutes = require('./health.routes');
const heroSlideRoutes = require('./hero-slide.routes');
const messageRoutes = require('./message.routes');
const profileRoutes = require('./profile.routes');
const projectRoutes = require('./project.routes');
const settingRoutes = require('./setting.routes');
const skillRoutes = require('./skill.routes');
const socialLinkRoutes = require('./social-link.routes');
const technologyRoutes = require('./technology.routes');

const apiRouter = Router();

apiRouter.use(healthRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use(profileRoutes);
apiRouter.use(socialLinkRoutes);
apiRouter.use(skillRoutes);
apiRouter.use(technologyRoutes);
apiRouter.use(projectRoutes);
apiRouter.use(experienceRoutes);
apiRouter.use(educationRoutes);
apiRouter.use(achievementRoutes);
apiRouter.use(galleryRoutes);
apiRouter.use(heroSlideRoutes);
apiRouter.use(messageRoutes);
apiRouter.use(settingRoutes);
apiRouter.use(dashboardRoutes);

module.exports = apiRouter;
