export const APPOINTMENT_STATUS = {
  SCHEDULED: 'SCHEDULED',
  CONFIRMED: 'CONFIRMED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  NO_SHOW: 'NO_SHOW',
} as const;

export type AppointmentStatusType = (typeof APPOINTMENT_STATUS)[keyof typeof APPOINTMENT_STATUS];

// Valid status transitions
export const STATUS_TRANSITIONS: Record<AppointmentStatusType, AppointmentStatusType[]> = {
  SCHEDULED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['IN_PROGRESS', 'CANCELLED', 'NO_SHOW'],
  IN_PROGRESS: ['COMPLETED', 'NO_SHOW'],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
} as const;

// Check if a status transition is valid
export function isValidStatusTransition(
  currentStatus: AppointmentStatusType,
  targetStatus: AppointmentStatusType
): boolean {
  return STATUS_TRANSITIONS[currentStatus]?.includes(targetStatus) ?? false;
}

// Terminal statuses (cannot be changed)
export const TERMINAL_STATUSES: AppointmentStatusType[] = ['COMPLETED', 'CANCELLED', 'NO_SHOW'];

export function isTerminalStatus(status: AppointmentStatusType): boolean {
  return TERMINAL_STATUSES.includes(status);
}

// Default appointment settings
export const DEFAULT_APPOINTMENT_DURATION_MINUTES = 60;

export const DEFAULT_BUSINESS_HOURS = {
  start: 9, // 9 AM
  end: 17,  // 5 PM
} as const;

// Staff colors for calendar display
export const STAFF_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#84CC16', // Lime
] as const;

export function getNextStaffColor(existingColors: string[]): string {
  for (const color of STAFF_COLORS) {
    if (!existingColors.includes(color)) {
      return color;
    }
  }
  return STAFF_COLORS[0];
}
