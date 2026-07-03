require('dotenv').config();
const app = require('./app');
const config = require('./config');

const server = app.listen(config.port, () => {
  console.log(`
  ╔══════════════════════════════════════════════╗
  ║           QA Bank API v1.0.0                 ║
  ║   Educational Digital Bank for QA Engineers  ║
  ╠══════════════════════════════════════════════╣
  ║  Server:    http://localhost:${config.port}           ║
  ║  Swagger:   http://localhost:${config.port}/api-docs  ║
  ║  Health:    http://localhost:${config.port}/health    ║
  ║  QA Mode:   ${config.qaMode ? 'ENABLED ' : 'DISABLED'}                       ║
  ╚══════════════════════════════════════════════╝
  `);
});

module.exports = server;
