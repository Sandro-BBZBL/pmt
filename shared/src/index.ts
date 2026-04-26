// ─────────────────────────────────────────────────────────
// Custom Craft PMT — Shared Types
// ─────────────────────────────────────────────────────────

// ─── Enums ───────────────────────────────────────────────

export enum Role {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export enum CustomerStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  LEAD = 'LEAD',
}

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  IN_PROGRESS = 'IN_PROGRESS',
  ON_HOLD = 'ON_HOLD',
  REVIEW = 'REVIEW',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum NotificationType {
  INFO = 'INFO',
  WARNING = 'WARNING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export enum FinanceType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

// ─── User ────────────────────────────────────────────────

export interface IUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  isActive: boolean;
  avatar: string | null;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateUser {
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface ISetPasswordRequest {
  token: string;
  password: string;
}

export interface IAuthResponse {
  user: IUser;
  token: string;
}

// ─── Customer ────────────────────────────────────────────

export interface ICustomer {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  address: string | null;
  notes: string | null;
  status: CustomerStatus;
  createdAt: string;
  updatedAt: string;
  _count?: {
    projects: number;
  };
}

export interface ICreateCustomer {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  address?: string;
  notes?: string;
  status?: CustomerStatus;
}

// ─── Project ─────────────────────────────────────────────

export interface IProject {
  id: number;
  name: string;
  description: string | null;
  status: ProjectStatus;
  priority: Priority;
  startDate: string | null;
  dueDate: string | null;
  budget: number | null;
  customerId: number | null;
  createdById: number;
  createdAt: string;
  updatedAt: string;
  customer?: ICustomer;
  createdBy?: IUser;
  members?: IProjectMember[];
  _count?: {
    documents: number;
    members: number;
    finances: number;
  };
}

export interface ICreateProject {
  name: string;
  description?: string;
  status?: ProjectStatus;
  priority?: Priority;
  startDate?: string;
  dueDate?: string;
  budget?: number;
  customerId?: number;
}

export interface IProjectMember {
  id: number;
  userId: number;
  projectId: number;
  role: string;
  joinedAt: string;
  user?: IUser;
}

// ─── Document ────────────────────────────────────────────

export interface IDocument {
  id: number;
  name: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  projectId: number | null;
  uploadedById: number;
  createdAt: string;
  project?: IProject;
  uploadedBy?: IUser;
}

// ─── Notification ────────────────────────────────────────

export interface INotification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  link: string | null;
  createdAt: string;
}

// ─── Finance ─────────────────────────────────────────────

export interface IFinance {
  id: number;
  projectId: number | null;
  userId: number;
  type: FinanceType;
  category: string;
  amount: number;
  currency: string;
  description: string | null;
  date: string;
  createdAt: string;
  updatedAt: string;
  project?: IProject;
  user?: IUser;
}

export interface ICreateFinance {
  projectId?: number;
  type: FinanceType;
  category: string;
  amount: number;
  currency?: string;
  description?: string;
  date: string;
}

// ─── Password Entry ─────────────────────────────────────

export interface IPasswordEntry {
  id: number;
  userId: number;
  title: string;
  username: string | null;
  password?: string; // Only included on detail view (decrypted)
  url: string | null;
  notes: string | null;
  category: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ICreatePasswordEntry {
  title: string;
  username?: string;
  password: string;
  url?: string;
  notes?: string;
  category?: string;
}

// ─── Dashboard ───────────────────────────────────────────

export interface IDashboardStats {
  totalProjects: number;
  activeProjects: number;
  totalCustomers: number;
  totalDocuments: number;
  totalIncome: number;
  totalExpenses: number;
  projectsByStatus: Record<ProjectStatus, number>;
  recentActivity: INotification[];
  upcomingDeadlines: IProject[];
}

// ─── API Response ────────────────────────────────────────

export interface IApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface IPaginatedResponse<T> extends IApiResponse<T[]> {
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
