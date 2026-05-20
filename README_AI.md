# 🤖 Custom Craft PMT — AI Developer Context & Handover Documentation

This file compiles the full architectural layout, schema definitions, endpoint registry, security implementation, and execution blueprints for **Custom Craft PMT (Project Management Tool)**. It serves as an instant context loader for any AI system or human developer picking up this project.

---

## 🏗 Technology Stack & Architecture

Custom Craft PMT is a secure, modern, full-stack project management system built in a monorepo structure using **npm Workspaces**.

- **Frontend:** Next.js 14 (App Router, TypeScript, Vanilla CSS + Tailwind CSS)
- **Backend:** Node.js + Express.js (TypeScript)
- **Database:** MySQL 8.0+
- **ORM:** Prisma ORM
- **Authentication:** JSON Web Tokens (JWT) + bcrypt password hashing
- **Security:** Helmet.js, Axios Interceptors, Zod validation, AES-256-GCM encryption for credentials
- **Deployment:** PM2 Process Manager + Apache Reverse Proxy (or Docker-compose)

---

## 📁 Repository Directory Map

The monorepo coordinates three main workspaces: `frontend`, `backend`, and `shared`.

```
pmt/
├── backend/                       # Express.js backend application
│   ├── src/
│   │   ├── config/                # Environment config loader (env.ts)
│   │   ├── controllers/           # Route handler controllers (User, Project, auth, etc.)
│   │   ├── middleware/            # JWT auth, role validation, rate limiting, error handling
│   │   ├── routes/                # Express router endpoints mapping
│   │   ├── services/              # Business logic services
│   │   ├── utils/                 # Crypto helpers, token generators, SMTP mailers
│   │   └── index.ts               # Express entrypoint, middlewares, and server boot
│   ├── package.json
│   └── tsconfig.json
├── frontend/                      # Next.js 14 Next App router
│   ├── src/
│   │   ├── app/                   # App Router pages and layout templates
│   │   │   ├── admin/             # Admin User Management views
│   │   │   ├── calendar/          # Monthly calendar event views
│   │   │   ├── customers/         # CRM style Customer panel
│   │   │   ├── documents/         # Document library and uploaded files manager
│   │   │   ├── finances/          # Ledger income/expense tracking
│   │   │   ├── passwords/         # Encrypted password manager vault
│   │   │   ├── projects/          # Kanban / List view project layout
│   │   │   ├── AppLayout.tsx      # Sidebar + Topbar app wrapper
│   │   │   └── layout.tsx         # Next.js main document root layout
│   │   ├── components/            # UI components (layout/Sidebar, layout/Topbar)
│   │   ├── lib/                   # Axios API instance (api.ts), Auth Context (auth.tsx), utils
│   │   └── styles/                # CSS styling files
│   ├── package.json
│   ├── tailwind.config.ts
│   └── tsconfig.json
├── shared/                        # Shared TypeScript structures across workspaces
│   ├── src/
│   │   └── index.ts               # Shared enums (Role, ProjectStatus, etc.) and interfaces (IUser, IProject, etc.)
│   ├── package.json
│   └── tsconfig.json
├── prisma/                        # DB management
│   ├── schema.prisma              # Prisma schema definition
│   └── seed.ts                    # DB seeding script (creates initial admin accounts)
├── uploads/                       # Directory for storing physical file uploads (gitignored)
├── docker/                        # Config files for containerized setup
├── .htaccess                      # Apache security and configuration rulebook
├── ecosystem.config.js            # PM2 production process configuration
├── docker-compose.yml             # Docker services blueprint
├── package.json                   # Monorepo workspaces coordinator
└── README.md                      # General user-facing readme
```

---

## 🗄 Database Schema (Prisma)

The schema operates on **MySQL 8.0**. Below are the relationships and column types compiled from [schema.prisma](file:///c:/Users/Startklar/OneDrive%20-%20SBL/Dokumente/CustomCraft/Dashboard_cc/pmt/prisma/schema.prisma):

```mermaid
erDiagram
    User ||--o{ ProjectMember : memberOf
    User ||--o{ Notification : receives
    User ||--o{ Document : uploads
    User ||--o{ Finance : records
    User ||--o{ PasswordEntry : stores
    User ||--o{ Project : creates
    Customer ||--o{ Project : owns
    Project ||--o{ ProjectMember : hasMembers
    Project ||--o{ Document : associatedWith
    Project ||--o{ Finance : budgetEntries
```

### Models Checklist
1. **User**
   - `id`: `Int` (Autoincrement, Primary Key)
   - `email`: `String` (Unique)
   - `password`: `String?` (Null until activated via invite link)
   - `firstName`, `lastName`: `String`
   - `role`: `Role` enum (`ADMIN`, `USER`)
   - `isActive`: `Boolean` (Default `false`)
   - `inviteToken`: `String?` (Unique, secure hexadecimal token)
   - `inviteExpiresAt`: `DateTime?`
   - `avatar`: `String?`
   - `lastLogin`: `DateTime?`
   - `createdAt`, `updatedAt`: `DateTime`

2. **Customer**
   - `id`: `Int` (Autoincrement, PK)
   - `name`: `String`
   - `email`, `phone`, `company`, `address`, `notes`: `String?`
   - `status`: `CustomerStatus` enum (`ACTIVE`, `INACTIVE`, `LEAD`)

3. **Project**
   - `id`: `Int` (Autoincrement, PK)
   - `name`: `String`, `description`: `String?`
   - `status`: `ProjectStatus` enum (`PLANNING`, `IN_PROGRESS`, `ON_HOLD`, `REVIEW`, `COMPLETED`, `CANCELLED`)
   - `priority`: `Priority` enum (`LOW`, `MEDIUM`, `HIGH`, `URGENT`)
   - `startDate`, `dueDate`: `DateTime?`
   - `budget`: `Decimal?` (12, 2)
   - `customerId`: `Int?` (Foreign key to `Customer`, sets `onDelete: SetNull`)
   - `createdById`: `Int` (Foreign key to `User` who created it)

4. **ProjectMember** (Explicit Many-to-Many join table)
   - `id`: `Int` (Autoincrement, PK)
   - `userId`: `Int` (FK to `User`, cascades on delete)
   - `projectId`: `Int` (FK to `Project`, cascades on delete)
   - `role`: `String` (Default: `"member"`, leads, viewers, etc.)
   - `joinedAt`: `DateTime` (Default `now()`)
   - Unique Index: `[userId, projectId]`

5. **Document**
   - `id`: `Int` (Autoincrement, PK)
   - `name`, `fileName`, `filePath`, `mimeType`: `String`
   - `fileSize`: `Int` (Bytes)
   - `projectId`: `Int?` (FK to `Project`, sets `onDelete: SetNull`)
   - `uploadedById`: `Int` (FK to `User`)

6. **Notification**
   - `id`: `Int` (Autoincrement, PK)
   - `userId`: `Int` (FK to `User`, cascades on delete)
   - `title`: `String`, `message`: `String`
   - `type`: `NotificationType` enum (`INFO`, `WARNING`, `SUCCESS`, `ERROR`)
   - `isRead`: `Boolean` (Default `false`)
   - `link`: `String?`

7. **Finance**
   - `id`: `Int` (Autoincrement, PK)
   - `projectId`: `Int?` (FK to `Project`, sets `onDelete: SetNull`)
   - `userId`: `Int` (FK to `User`)
   - `type`: `FinanceType` enum (`INCOME`, `EXPENSE`)
   - `category`: `String`, `amount`: `Decimal` (12, 2), `currency`: `String` (Default `"CHF"`)
   - `description`: `String?`, `date`: `DateTime`

8. **PasswordEntry** (Credential Vault)
   - `id`: `Int` (Autoincrement, PK)
   - `userId`: `Int` (FK to `User`, cascades on delete)
   - `title`: `String`, `username`: `String?`
   - `password`: `String` (AES-256-GCM encrypted string, stored in database)
   - `url`, `notes` (AES-256-GCM encrypted or null), `category`: `String?`

---

## 🔒 Security Architecture & Cryptography

### 1. Invite-Only Activation Workflow
Users cannot sign up freely. Instead, they are created through an administrative workflow:
1. **Creation:** An `ADMIN` user hits `POST /api/users`. The backend inserts the user with `isActive = false`, leaving the `password` field `null`.
2. **Token Generation:** The system calls `generateSecureToken(48)` (generating a secure random hexadecimal string) and assigns it to the user as `inviteToken` with a 24-hour expiration (`inviteExpiresAt`).
3. **Invite Link:** The admin retrieves an invite link: `https://pmt.sbucher.ch/set-password?token=<token>`. If SMTP email configuration is active, the link is emailed automatically. Otherwise, it is copied manually by the Admin.
4. **Activation:** The invitee visits `/set-password?token=xxx` on the frontend, enters their password, which sends a `POST /api/auth/set-password` request. The backend hashes the password using `bcrypt` (12 salt rounds), clears the `inviteToken`/`inviteExpiresAt`, and changes `isActive` to `true`.

### 2. AES-256-GCM Credential Vault Encryption
The password vault uses authenticated symmetric encryption via `aes-256-gcm`:
- **Key Source:** `process.env.ENCRYPTION_KEY` must be a 32-byte hex key (64 characters).
- **IV Size:** 16 bytes.
- **Authentication Tag:** GCM mode generates a 16-byte authentication tag to guarantee integrity.
- **Storage Format:** Strings are returned and stored in the database in the colon-separated format:
  `iv(hex):authTag(hex):encryptedData(hex)`
- **Key Files:** The encryption helper logic resides in [crypto.ts](file:///c:/Users/Startklar/OneDrive%20-%20SBL/Dokumente/CustomCraft/Dashboard_cc/pmt/backend/src/utils/crypto.ts).

---

## 🌐 API Endpoint Blueprint

All requests are prefixed with `/api`. Authenticated routes (`✅`) require a `Bearer <token>` token in the header. Admin routes (`🔒`) verify the user has the `ADMIN` role.

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| **POST** | `/auth/login` | ❌ | Logs user in, returns signed JWT token + user details |
| **POST** | `/auth/set-password` | ❌ | Sets user password using active invite token |
| **GET** | `/auth/me` | ✅ | Returns token user profile data |
| **GET** | `/users` | 🔒 | Returns user collection list |
| **POST** | `/users` | 🔒 | Creates user in inactive state, outputs token invite link |
| **GET** | `/users/:id` | 🔒 | Retrieves unique user details |
| **PUT** | `/users/:id` | 🔒 | Updates user parameters |
| **DELETE** | `/users/:id` | 🔒 | Deletes user (Cascades cascade-tagged links) |
| **POST** | `/users/:id/resend-invite` | 🔒 | Generates a new invite token and returns link |
| **GET** | `/projects` | ✅ | Returns project checklist |
| **POST** | `/projects` | ✅ | Launches a new project |
| **GET** | `/projects/:id` | ✅ | Fetches exact project workspace (details, members, documents) |
| **PUT** | `/projects/:id` | ✅ | Modifies project parameters |
| **DELETE** | `/projects/:id` | ✅ | Deletes project |
| **POST** | `/projects/:id/members` | ✅ | Adds member role allocation mapping to project |
| **DELETE** | `/projects/:id/members/:userId` | ✅ | Removes member allocation mapping from project |
| **GET** | `/customers` | ✅ | Lists customers CRM registry |
| **POST** | `/customers` | ✅ | Appends client details profile |
| **GET** | `/customers/:id` | ✅ | Retrieves customer CRM page |
| **PUT** | `/customers/:id` | ✅ | Edits customer profile details |
| **DELETE** | `/customers/:id` | ✅ | Deletes customer profile |
| **GET** | `/documents` | ✅ | Lists documents database |
| **POST** | `/documents/upload` | ✅ | Uploads physical file, stores metadata mapping |
| **GET** | `/documents/:id/download`| ✅ | Streams mapped file download from storage |
| **DELETE** | `/documents/:id` | ✅ | Removes file system asset and metadata entry |
| **GET** | `/notifications` | ✅ | Fetches unread & historical user notifications |
| **PUT** | `/notifications/:id/read` | ✅ | Marks notification as read |
| **PUT** | `/notifications/read-all` | ✅ | Marks all notifications as read |
| **GET** | `/finances` | ✅ | Lists income/expense registry database |
| **POST** | `/finances` | ✅ | Appends finance ledger entry |
| **PUT** | `/finances/:id` | ✅ | Edits finance ledger entry |
| **DELETE** | `/finances/:id` | ✅ | Removes finance ledger entry |
| **GET** | `/finances/summary` | ✅ | Calculates total income, expense, and currency totals |
| **GET** | `/passwords` | ✅ | Lists stored password logs (passwords remain encrypted) |
| **GET** | `/passwords/:id` | ✅ | Decrypts and returns selected password data |
| **POST** | `/passwords` | ✅ | Encrypts and saves password |
| **PUT** | `/passwords/:id` | ✅ | Modifies encrypted credential entries |
| **DELETE** | `/passwords/:id` | ✅ | Purges credential entry from database |
| **GET** | `/dashboard/stats` | ✅ | Aggregates analytical statistics overview widgets |
| **GET** | `/dashboard/recent` | ✅ | Lists current active feed notifications |
| **GET** | `/dashboard/calendar` | ✅ | Returns start and end deadlines for projects |
| **GET** | `/health` | ❌ | Returns service uptime & resource check |

---

## 💻 Frontend Request & Authentication Flow

Frontend API calls are abstracted using Axios. An Axios interceptor in [api.ts](file:///c:/Users/Startklar/OneDrive%20-%20SBL/Dokumente/CustomCraft/Dashboard_cc/pmt/frontend/src/lib/api.ts) intercept requests and responses:
1. **Bearer Token Injection:** Checks `localStorage` for `pmt_token`. If present, it attaches it as `Authorization: Bearer <token>`.
2. **Automatic Session Expiry Redirect:** If the server returns a `401 Unauthorized` status (e.g. expired token) and the user is not on `/login` or `/set-password`, the interceptor clears local storage and forces a redirect to the `/login` route.

---

## ⚙️ Development and Production Deployment Orchestration

### Environment Template (`.env`)
Create a `.env` in the root folder with the following variables:
```env
DATABASE_URL="mysql://pmt_user:your_password@localhost:3306/pmt_db"
JWT_SECRET="long-64-character-cryptographic-string"
JWT_EXPIRES_IN="7d"
BACKEND_PORT=5000
FRONTEND_URL="https://pmt.sbucher.ch"
NODE_ENV="development" # Set "production" in live environments
SMTP_HOST="smtp.example.com"
SMTP_PORT=587
SMTP_USER="smtp-username"
SMTP_PASS="smtp-password"
SMTP_FROM="noreply@sbucher.ch"
ENCRYPTION_KEY="64-char-hex-string-for-32-byte-key"
UPLOAD_MAX_SIZE=10485760 # 10MB in bytes
UPLOAD_DIR="./uploads"
```

### CLI Command Blueprint

#### Local Development
```bash
# Install dependencies for all workspaces
npm install

# Run backend development server and Next.js frontend in parallel
npm run dev

# Access the Database Studio UI
npm run db:studio
```

#### Database Schema Sync & Seed
```bash
# Push schema updates to the dev database and generate local Prisma clients
npm run db:migrate

# Seed DB with core admin accounts (defined in prisma/seed.ts)
npm run db:seed
```

#### Production Build & PM2 Process Management
The application is pre-configured to run under PM2 utilizing the cluster config in [ecosystem.config.js](file:///c:/Users/Startklar/OneDrive%20-%20SBL/Dokumente/CustomCraft/Dashboard_cc/pmt/ecosystem.config.js).

```bash
# Build TypeScript shared types, backend dist files, and frontend bundles
npm run build

# Start or restart production instances of the frontend and backend using PM2
pm2 start ecosystem.config.js --env production

# Ensure process list is saved for server startup scripts
pm2 save
```
