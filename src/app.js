const cookieParser = require('cookie-parser');
const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const { corsOptions } = require('./config/cors');
const { swaggerSpec } = require('./config/swagger');
const { errorMiddleware } = require('./middlewares/error.middleware');
const apiRouter = require('./routes');

const app = express();

// Diperlukan agar express-rate-limit membaca IP asli di belakang reverse proxy (Railway/Nginx)
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Dokumentasi OpenAPI / Swagger
app.get('/api/docs.json', (_req, res) => {
  res.json(swaggerSpec);
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// REST API v1
app.use('/api/v1', apiRouter);

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan',
  });
});

app.use(errorMiddleware);

module.exports = app;
