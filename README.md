# ⚡ Custom Craft PMT — Project Management Tool

> [!NOTE]
> **AI Handover Context:** If you are an AI assistant picking up this project, please read the comprehensive technical context, database schemas, and cryptographic definitions in [README_AI.md](file:///c:/Users/Startklar/OneDrive - SBL/Dokumente/CustomCraft/Dashboard_cc/pmt/README_AI.md).

A secure, modern, full-stack project management system built for **Custom Craft**.

**Live URL:** `https://pmt.sbucher.ch`

---

## 🏗 Architecture

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router, TypeScript, Tailwind CSS) |
| Backend | Node.js + Express.js (TypeScript) |
| Database | MySQL 8.0 |
| ORM | Prisma |
| Auth | JWT (email + password, bcrypt) |
| Deployment | Apache reverse proxy + PM2 |

## 📁 Project Structure

```
pmt/
├── frontend/          # Next.js 14 application
├── backend/           # Express.js API server
├── shared/            # Shared TypeScript types
├── prisma/            # Database schema + migrations + seed
├── uploads/           # File uploads (gitignored)
├── docker/            # Docker configuration
├── .htaccess          # Apache security config
├── ecosystem.config.js # PM2 process manager
├── docker-compose.yml # Docker setup (optional)
└── README.md          # This file
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites

- **Node.js** 18+ ([download](https://nodejs.org/))
- **MySQL** 8.0+ ([download](https://dev.mysql.com/downloads/))
- **npm** 9+ (comes with Node.js)

### 1. Clone & Install

```bash
git clone <repository-url> pmt
cd pmt
npm install
```

### 2. Configure Environment

```bash
# Copy and edit the environment file
cp .env.example .env
```

Edit `.env` with your values:

```env
DATABASE_URL="mysql://pmt_user:YOUR_PASSWORD@localhost:3306/pmt_db"
JWT_SECRET="generate-a-64-char-random-string"
ENCRYPTION_KEY="generate-with-node -e console.log(require('crypto').randomBytes(32).toString('hex'))"
FRONTEND_URL="http://localhost:3000"
```

### 3. Setup Database

```bash
# Create MySQL database
mysql -u root -p -e "CREATE DATABASE pmt_db; CREATE USER 'pmt_user'@'localhost' IDENTIFIED BY 'YOUR_PASSWORD'; GRANT ALL PRIVILEGES ON pmt_db.* TO 'pmt_user'@'localhost'; FLUSH PRIVILEGES;"

# Run Prisma migrations
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate

# Seed the database (creates admin user)
npm run db:seed
```

### 4. Start Development Servers

```bash
# Start both frontend and backend
npm run dev
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Prisma Studio:** `npx prisma studio` (http://localhost:5555)

### 5. Login

```
Email:    admin@customcraft.ch
Password: Admin@2024!
```

⚠️ **Change this password immediately!**

---

## 🔐 Authentication System

### How User Creation Works

1. **Admin** creates a user via Admin Panel → User Management → Create User
2. System creates user with `isActive: false` and generates a secure invite token
3. Admin gets an **invite link** (copied to clipboard or sent via email if SMTP configured)
4. User opens the invite link → lands on `/set-password?token=xxx`
5. User creates a strong password → account becomes `isActive: true`
6. User can now log in with email + password

### Security Features

| Feature | Implementation |
|---------|---------------|
| Password hashing | bcrypt (12 salt rounds) |
| Token auth | JWT with 7-day expiry |
| Rate limiting | 5 login attempts / 15 min |
| Input validation | Zod schemas on all endpoints |
| SQL injection | Prisma parameterized queries |
| XSS protection | Helmet.js + security headers |
| Encryption | AES-256-GCM for password vault |
| File upload | MIME type validation, size limits |

### Roles

| Role | Permissions |
|------|------------|
| **ADMIN** | Full access, user management, delete operations |
| **USER** | CRUD on projects/customers/documents, own passwords, own notifications |

---

## 📦 Core Modules

| Module | Description |
|--------|-------------|
| **Dashboard** | Stats overview, project status breakdown, financial summary, upcoming deadlines |
| **Projects** | Kanban board + table view, status tracking, budget, member management |
| **Customers** | CRM-style customer management with contact info and linked projects |
| **Documents** | Drag-and-drop file upload, download, categorization by project |
| **Calendar** | Month view with project start dates and deadline markers |
| **Finances** | Income/expense tracking, category breakdown, financial summary |
| **Passwords** | AES-256-GCM encrypted credential vault with show/copy/hide |
| **Notifications** | In-app notification center with unread badges |
| **Admin Panel** | User creation, invite management, activation/deactivation |

---

## 🌐 Production Deployment (pmt.sbucher.ch)

### Server Prerequisites

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18 LTS
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MySQL 8.0
sudo apt install -y mysql-server
sudo mysql_secure_installation

# Install PM2 globally
sudo npm install -g pm2

# Install Apache modules
sudo a2enmod proxy proxy_http rewrite ssl headers deflate expires
sudo systemctl restart apache2

# Install Certbot (Let's Encrypt SSL)
sudo apt install -y certbot python3-certbot-apache
```

### Step 1: Upload Project

```bash
# On the server
cd /var/www
git clone <repository-url> pmt
cd pmt
npm install --production
```

### Step 2: Configure Environment

```bash
cp .env.example .env
nano .env
```

Set production values:
```env
DATABASE_URL="mysql://pmt_user:STRONG_PASSWORD@localhost:3306/pmt_db"
JWT_SECRET="<64-char-random-string>"
ENCRYPTION_KEY="<generate-with-crypto>"
FRONTEND_URL="https://pmt.sbucher.ch"
NODE_ENV="production"
```

### Step 3: Setup Database

```bash
sudo mysql -u root -p
```

```sql
CREATE DATABASE pmt_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'pmt_user'@'localhost' IDENTIFIED BY 'STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON pmt_db.* TO 'pmt_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

```bash
npx prisma migrate deploy
npx prisma generate
npm run db:seed
```

### Step 4: Build for Production

```bash
# Build backend
cd backend && npx tsc && cd ..

# Build frontend
cd frontend && npm run build && cd ..
```

### Step 5: Apache VirtualHost

Create `/etc/apache2/sites-available/pmt.sbucher.ch.conf`:

```apache
<VirtualHost *:80>
    ServerName pmt.sbucher.ch
    
    # Redirect HTTP to HTTPS
    RewriteEngine On
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}$1 [R=301,L]
</VirtualHost>

<VirtualHost *:443>
    ServerName pmt.sbucher.ch
    DocumentRoot /var/www/pmt
    
    # SSL (Let's Encrypt)
    SSLEngine on
    SSLCertificateFile /etc/letsencrypt/live/pmt.sbucher.ch/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/pmt.sbucher.ch/privkey.pem
    
    # Proxy settings
    ProxyPreserveHost On
    ProxyRequests Off
    
    # API requests → Express backend (port 5000)
    ProxyPass /api http://127.0.0.1:5000/api
    ProxyPassReverse /api http://127.0.0.1:5000/api
    
    # File uploads → Express backend
    ProxyPass /uploads http://127.0.0.1:5000/uploads
    ProxyPassReverse /uploads http://127.0.0.1:5000/uploads
    
    # Everything else → Next.js frontend (port 3000)
    ProxyPass / http://127.0.0.1:3000/
    ProxyPassReverse / http://127.0.0.1:3000/
    
    # Logging
    ErrorLog ${APACHE_LOG_DIR}/pmt-error.log
    CustomLog ${APACHE_LOG_DIR}/pmt-access.log combined
</VirtualHost>
```

```bash
# Enable site
sudo a2ensite pmt.sbucher.ch.conf
sudo apache2ctl configtest
sudo systemctl reload apache2
```

### Step 6: SSL Certificate (Let's Encrypt)

```bash
sudo certbot --apache -d pmt.sbucher.ch
# Follow the prompts to set up auto-renewal
```

### Step 7: Start with PM2

```bash
cd /var/www/pmt

# Create logs directory
mkdir -p logs

# Start both servers
pm2 start ecosystem.config.js --env production

# Save PM2 process list (auto-restart on reboot)
pm2 save
pm2 startup
```

### Step 8: Verify

```bash
# Check PM2 processes
pm2 status

# Check security headers
curl -I https://pmt.sbucher.ch

# Check API health
curl https://pmt.sbucher.ch/api/health
```

---

## 🐳 Docker Deployment (Alternative)

```bash
# Copy and edit environment
cp .env.example .env
nano .env

# Start all services
docker-compose up -d

# Run migrations
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npx prisma db seed

# Check status
docker-compose ps
```

---

## 🔧 Maintenance

### Database Backups

```bash
# Create backup
mysqldump -u pmt_user -p pmt_db > backup_$(date +%Y%m%d).sql

# Restore backup
mysql -u pmt_user -p pmt_db < backup_20240101.sql
```

### Log Rotation

```bash
# PM2 log rotation
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### Updates

```bash
cd /var/www/pmt
git pull origin main
npm install
npx prisma migrate deploy
npx prisma generate
cd backend && npx tsc && cd ..
cd frontend && npm run build && cd ..
pm2 restart all
```

---

## 📊 Scaling Recommendations

| Area | Short-term | Long-term |
|------|-----------|-----------|
| Backend | PM2 cluster (2-4 cores) | Kubernetes |
| Database | Read replicas | Managed MySQL (RDS) |
| Files | Local disk + rsync backup | S3/MinIO object storage |
| Cache | In-memory (node-cache) | Redis |
| Search | MySQL LIKE | Meilisearch |
| Email | SMTP/Nodemailer | SendGrid/SES |
| Monitoring | PM2 dashboard | Grafana + Prometheus |
| CI/CD | Manual deploy | GitHub Actions → SSH |

---

## 📝 API Documentation

Base URL: `https://pmt.sbucher.ch/api`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/login` | ❌ | Login |
| POST | `/auth/set-password` | ❌ | Set password (invite) |
| GET | `/auth/me` | ✅ | Current user |
| GET | `/users` | 🔒 | List users (admin) |
| POST | `/users` | 🔒 | Create user (admin) |
| GET/PUT/DELETE | `/users/:id` | 🔒 | User CRUD (admin) |
| GET/POST | `/projects` | ✅ | List/create projects |
| GET/PUT/DELETE | `/projects/:id` | ✅ | Project CRUD |
| POST/DELETE | `/projects/:id/members` | ✅ | Manage members |
| GET/POST | `/customers` | ✅ | List/create customers |
| GET/PUT/DELETE | `/customers/:id` | ✅ | Customer CRUD |
| GET | `/documents` | ✅ | List documents |
| POST | `/documents/upload` | ✅ | Upload file |
| GET | `/documents/:id/download` | ✅ | Download file |
| GET | `/notifications` | ✅ | List notifications |
| PUT | `/notifications/read-all` | ✅ | Mark all read |
| GET/POST | `/finances` | ✅ | List/create entries |
| GET | `/finances/summary` | ✅ | Financial summary |
| GET/POST | `/passwords` | ✅ | List/create passwords |
| GET | `/passwords/:id` | ✅ | Get decrypted entry |
| GET | `/dashboard/stats` | ✅ | Dashboard stats |
| GET | `/dashboard/calendar` | ✅ | Calendar events |
| GET | `/health` | ❌ | Health check |

Legend: ❌ Public · ✅ Authenticated · 🔒 Admin only

---

## 📄 License

Proprietary — Custom Craft Internal Use Only

Built with ❤️ by Custom Craft Engineering Team
