// ============================================
// ENUMS
// ============================================

export type ActivityType = 'NOTE' | 'TASK' | 'CALL' | 'MEETING';
export type TaskStatus = 'pending' | 'completed';

// ============================================
// COMPANIES
// ============================================

export interface Company {
  id: string;
  name: string;
  website: string | null;
  industry: string | null;
  address: string | null;
  notes: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  _count?: {
    contacts: number;
    deals: number;
    activities?: number;
  };
  contacts?: Contact[];
  deals?: Deal[];
  activities?: Activity[];
}

export interface CreateCompanyInput {
  name: string;
  website?: string;
  industry?: string;
  address?: string;
  notes?: string;
  tags?: string[];
}

export interface UpdateCompanyInput {
  name?: string;
  website?: string;
  industry?: string;
  address?: string;
  notes?: string;
  tags?: string[];
}

export interface CompanyFilters {
  industry?: string;
  search?: string;
  tags?: string[];
}

// ============================================
// CONTACTS
// ============================================

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  title: string | null;
  notes: string | null;
  tags: string[];
  companyId: string | null;
  company: { id: string; name: string; website?: string; industry?: string } | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    deals: number;
    activities: number;
  };
  deals?: Deal[];
  activities?: Activity[];
}

export interface CreateContactInput {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  title?: string;
  notes?: string;
  tags?: string[];
  companyId?: string;
}

export interface UpdateContactInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  title?: string;
  notes?: string;
  tags?: string[];
  companyId?: string | null;
}

export interface ContactFilters {
  companyId?: string;
  search?: string;
  tags?: string[];
}

// ============================================
// PIPELINE STAGES
// ============================================

export interface PipelineStage {
  id: string;
  name: string;
  order: number;
  isWon: boolean;
  isLost: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    deals: number;
  };
  deals?: Deal[];
}

export interface CreatePipelineStageInput {
  name: string;
  order: number;
  isWon?: boolean;
  isLost?: boolean;
}

export interface UpdatePipelineStageInput {
  name?: string;
  order?: number;
  isWon?: boolean;
  isLost?: boolean;
}

// ============================================
// DEALS
// ============================================

export interface Deal {
  id: string;
  title: string;
  value: number;
  expectedClose: string | null;
  probability: number | null;
  description: string | null;
  stageId: string;
  stage: PipelineStage;
  companyId: string | null;
  company: { id: string; name: string; website?: string; industry?: string } | null;
  contactId: string | null;
  contact: { id: string; firstName: string; lastName: string; email?: string; phone?: string } | null;
  ownerId: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    activities: number;
  };
  activities?: Activity[];
}

export interface CreateDealInput {
  title: string;
  value?: number;
  stageId: string;
  contactId?: string;
  companyId?: string;
  expectedClose?: string;
  probability?: number;
  description?: string;
  ownerId?: string;
}

export interface UpdateDealInput {
  title?: string;
  value?: number;
  stageId?: string;
  contactId?: string | null;
  companyId?: string | null;
  expectedClose?: string | null;
  probability?: number | null;
  description?: string;
  ownerId?: string | null;
}

export interface DealFilters {
  stageId?: string;
  companyId?: string;
  contactId?: string;
  ownerId?: string;
  search?: string;
  isOpen?: boolean;
}

export interface DealsSummary {
  stages: {
    id: string;
    name: string;
    order: number;
    isWon: boolean;
    isLost: boolean;
    dealCount: number;
    totalValue: number;
  }[];
  totalPipelineValue: number;
  totalOpenDeals: number;
  wonDealsCount: number;
  wonDealsValue: number;
  lostDealsCount: number;
  winRate: number;
}

// ============================================
// ACTIVITIES
// ============================================

export interface Activity {
  id: string;
  type: ActivityType;
  content: string;
  dueDate: string | null;
  status: string | null;
  contactId: string | null;
  contact: { id: string; firstName: string; lastName: string } | null;
  companyId: string | null;
  company: { id: string; name: string } | null;
  dealId: string | null;
  deal: { id: string; title: string } | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateActivityInput {
  type: ActivityType;
  content: string;
  dueDate?: string;
  status?: string;
  contactId?: string;
  companyId?: string;
  dealId?: string;
  createdBy?: string;
}

export interface UpdateActivityInput {
  type?: ActivityType;
  content?: string;
  dueDate?: string | null;
  status?: string | null;
}

export interface ActivityFilters {
  type?: ActivityType;
  contactId?: string;
  companyId?: string;
  dealId?: string;
  status?: string;
}

// ============================================
// API RESPONSE
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// ============================================
// DASHBOARD
// ============================================

export interface DashboardData {
  summary: DealsSummary;
  recentActivities: Activity[];
  upcomingTasks: Activity[];
  overdueTasks: Activity[];
  dealsClosingThisMonth: Deal[];
}

// ============================================
// UI STATE
// ============================================

export interface DateRange {
  startDate: string;
  endDate: string;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}
