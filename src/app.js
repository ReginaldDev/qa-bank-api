const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const routes = require('./routes');
const { correlationMiddleware } = require('./middlewares/correlation.middleware');
const { errorHandler, notFoundHandler } = require('./middlewares/error.middleware');
const config = require('./config');

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(morgan(config.nodeEnv === 'development' ? 'dev' : 'combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(correlationMiddleware);

app.get('/health', (_req, res) => {
  res.json({
    status: 'UP',
    service: 'qa-bank-api',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    qaMode: config.qaMode,
  });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'QA Bank API - Documentation',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
  },
}));

app.get('/api-docs.json', (_req, res) => {
  res.json(swaggerSpec);
});

app.use(routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
