import dotenv from 'dotenv';
import path from 'path';

// Load .env from project root
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const env = {
  // Server
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.BACKEND_PORT || '5000', 10),
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-change-me',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

  // Email
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM: process.env.SMTP_FROM || 'noreply@sbucher.ch',

  // Encryption
  ENCRYPTION_KEY: process.env.ENCRYPTION_KEY || 'dev-encryption-key-change-in-production',

  // Uploads
  UPLOAD_MAX_SIZE: parseInt(process.env.UPLOAD_MAX_SIZE || '10485760', 10),
  UPLOAD_DIR: process.env.UPLOAD_DIR || path.resolve(__dirname, '../../../uploads'),
};

// Validate required env vars in production
if (env.NODE_ENV === 'production') {
  const required = ['JWT_SECRET', 'ENCRYPTION_KEY'];
  for (const key of required) {
    if (!process.env[key] || process.env[key]?.includes('change')) {
      console.error(`❌ Missing or default value for required env var: ${key}`);
      process.exit(1);
    }
  }
}
