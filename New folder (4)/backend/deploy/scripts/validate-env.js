#!/usr/bin/env node
/**
 * Pre-deploy env validation. Run: npm run deploy:check
 */
const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env');
if (!fs.existsSync(envPath)) {
  console.error('Missing .env file');
  process.exit(1);
}

require('dotenv').config({ path: envPath });

const required = [
  'MONGO_URI',
  'JWT_SECRET',
  'FRONTEND_URL',
  'NODE_ENV'
];

const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error('Missing required env vars:', missing.join(', '));
  process.exit(1);
}

if (process.env.JWT_SECRET?.includes('replace') || process.env.JWT_SECRET?.length < 32) {
  console.warn('Warning: use a strong JWT_SECRET (32+ chars)');
}

if (process.env.MONGO_URI?.includes('127.0.0.1') && process.env.NODE_ENV === 'production') {
  console.warn('Warning: production MONGO_URI points to localhost — use MongoDB Atlas');
}

console.log('Environment validation passed.');
