const http = require('http');
const app = require('./app');
const config = require('../config');

const server = http.createServer(app);

server.listen(config.port, () => {
  /* eslint-disable no-console */
  console.log(`Server listening on port ${config.port} (env: ${config.env})`);
  /* eslint-enable no-console */
});

// Graceful shutdown
const shutdown = () => {
  console.log('Shutting down...');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
  // Force quit after 10s
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
