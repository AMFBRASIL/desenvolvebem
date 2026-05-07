// User Roles and Types for DesenvolveBem Platform

export type UserRole = 'admin' | 'professional' | 'parent' | 'school';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  createdAt: Date;
  lastLogin?: Date;
}

export interface Child {
  id: string;
  name: string;
  birthDate: Date;
  parentId: string;
  professionalId?: string;
  schoolId?: string;
  status: 'active' | 'inactive';
  assessments: Assessment[];
  createdAt: Date;
}

export interface Assessment {
  id: string;
  childId: string;
  type: 'TDAH' | 'TEA' | 'TDL' | 'Dislexia' | 'Superdotação' | 'Apraxia';
  status: 'pending' | 'in_progress' | 'completed' | 'reviewed';
  score?: number;
  riskLevel?: 'low' | 'moderate' | 'high';
  completedAt?: Date;
  reviewedBy?: string;
  reportVersion: number;
  createdAt: Date;
}

export interface Report {
  id: string;
  assessmentId: string;
  version: number;
  content: ReportContent;
  status: 'draft' | 'pending_approval' | 'approved' | 'published';
  createdBy: string;
  approvedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReportContent {
  summary: string;
  categoryScores: CategoryScore[];
  aiInsights: string[];
  patterns: string[];
  recommendations: string[];
}

export interface CategoryScore {
  category: string;
  score: number;
  maxScore: number;
  level: 'low' | 'moderate' | 'high';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  actionUrl?: string;
  createdAt: Date;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  details: Record<string, unknown>;
  ipAddress?: string;
  createdAt: Date;
}

// Dashboard Stats
export interface DashboardStats {
  totalUsers: number;
  totalChildren: number;
  totalAssessments: number;
  completedAssessments: number;
  pendingReports: number;
  revenue: number;
  activeSubscriptions: number;
}

export interface ChartData {
  name: string;
  value: number;
  color?: string;
}
