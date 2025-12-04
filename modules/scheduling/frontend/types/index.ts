// ============================================
// ENUMS
// ============================================

export type AppointmentStatus = 'SCHEDULED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

// ============================================
// STAFF
// ============================================

export interface Staff {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: string | null;
  color: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    appointments: number;
  };
  appointments?: Appointment[];
}

export interface StaffSummary {
  id: string;
  name: string;
  color: string | null;
  role: string | null;
}

export interface CreateStaffInput {
  name: string;
  email?: string;
  phone?: string;
  role?: string;
  color?: string;
  isActive?: boolean;
}

export interface UpdateStaffInput {
  name?: string;
  email?: string | null;
  phone?: string | null;
  role?: string | null;
  color?: string | null;
  isActive?: boolean;
}

export interface StaffFilters {
  isActive?: boolean;
  search?: string;
}

// ============================================
// CONTACTS (from CRM)
// ============================================

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  title?: string | null;
}

// ============================================
// APPOINTMENTS
// ============================================

export interface Appointment {
  id: string;
  customerId: string | null;
  customer: Contact | null;
  staffId: string | null;
  staff: StaffSummary | null;
  startTime: string;
  endTime: string;
  title: string | null;
  notes: string | null;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAppointmentInput {
  customerId?: string;
  staffId?: string;
  startTime: string | Date;
  endTime: string | Date;
  title?: string;
  notes?: string;
}

export interface UpdateAppointmentInput {
  customerId?: string | null;
  staffId?: string | null;
  startTime?: string | Date;
  endTime?: string | Date;
  title?: string | null;
  notes?: string | null;
  status?: AppointmentStatus;
}

export interface AppointmentFilters {
  startDate?: string | Date;
  endDate?: string | Date;
  staffId?: string;
  customerId?: string;
  status?: AppointmentStatus;
  search?: string;
}

// ============================================
// CALENDAR
// ============================================

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  staffId: string | null;
  staffName: string | null;
  staffColor: string | null;
  customerName: string | null;
  status: AppointmentStatus;
}

export interface TimeSlot {
  hour: number;
  label: string;
}

export interface DayColumn {
  date: Date;
  label: string;
  isToday: boolean;
  events: CalendarEvent[];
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

export interface TodaysSummary {
  total: number;
  statusCounts: Record<string, number>;
  appointments: Appointment[];
}

// ============================================
// UI STATE
// ============================================

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

export type CalendarView = 'day' | 'week' | 'month';
