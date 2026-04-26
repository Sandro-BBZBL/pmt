module.exports = {
  apps: [
    {
      // ─── Backend API Server ─────────────────────────
      name: 'pmt-backend',
      script: './backend/dist/index.js',
      cwd: __dirname,
      instances: 2,
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env_production: {
        NODE_ENV: 'production',
        BACKEND_PORT: 5000,
      },
      env_development: {
        NODE_ENV: 'development',
        BACKEND_PORT: 5000,
      },
      // Logging
      error_file: './logs/backend-error.log',
      out_file: './logs/backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
    },
    {
      // ─── Frontend Next.js Server ────────────────────
      name: 'pmt-frontend',
      script: 'npm',
      args: 'run start --prefix frontend',
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      env_development: {
        NODE_ENV: 'development',
        PORT: 3000,
      },
      // Logging
      error_file: './logs/frontend-error.log',
      out_file: './logs/frontend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
    },
  ],
};
