/**
 * PM2 process manager — run from repo root on EC2:
 *   pm2 start deploy/ecosystem.config.cjs --env production
 *   pm2 save && pm2 startup
 */
const path = require('path');

const appRoot = process.env.APP_ROOT || '/var/www/foodflow';
const mlVenv = path.join(appRoot, 'recommendation-service', '.venv', 'bin');

module.exports = {
  apps: [
    {
      name: 'foodflow-api',
      script: 'src/server.js',
      cwd: appRoot,
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '512M',
      error_file: '/var/log/foodflow/api-error.log',
      out_file: '/var/log/foodflow/api-out.log',
      merge_logs: true,
      env_production: {
        NODE_ENV: 'production',
        PORT: 4000,
        HOST: '127.0.0.1'
      }
    },
    {
      name: 'foodflow-ml',
      script: `${mlVenv}/uvicorn`,
      args: 'app.main:app --host 127.0.0.1 --port 8000',
      cwd: path.join(appRoot, 'recommendation-service'),
      interpreter: 'none',
      watch: false,
      max_memory_restart: '384M',
      error_file: '/var/log/foodflow/ml-error.log',
      out_file: '/var/log/foodflow/ml-out.log',
      env_production: {
        USE_MONGO: 'true'
      }
    }
  ]
};
