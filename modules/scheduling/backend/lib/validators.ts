import { z } from 'zod';

// ============================================
// STAFF VALIDATORS
// ============================================

export const CreateStaffSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email address').optional().nullable(),
  phone: z.string().max(20).optional().nullable(),
  role: z.string().max(50).optional().nullable(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex color').optional().nullable(),
  isActive: z.boolean().optional(),
});

export const UpdateStaffSchema = z.object({
  name: z.string().min(1, 'Name cannot be empty').max(100).optional(),
  email: z.string().email('Invalid email address').optional().nullable(),
  phone: z.string().max(20).optional().nullable(),
  role: z.string().max(50).optional().nullable(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex color').optional().nullable(),
  isActive: z.boolean().optional(),
});

export type CreateStaffInput = z.infer<typeof CreateStaffSchema>;
export type UpdateStaffInput = z.infer<typeof UpdateStaffSchema>;

// ============================================
// APPOINTMENT VALIDATORS
// ============================================

export const AppointmentStatusEnum = z.enum([
  'SCHEDULED',
  'CONFIRMED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'NO_SHOW',
]);

export const CreateAppointmentSchema = z.object({
  customerId: z.string().uuid('Invalid customer ID').optional().nullable(),
  staffId: z.string().uuid('Invalid staff ID').optional().nullable(),
  startTime: z.string().datetime({ message: 'Invalid start time' }).or(z.date()),
  endTime: z.string().datetime({ message: 'Invalid end time' }).or(z.date()),
  title: z.string().max(200).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
}).refine(
  (data) => {
    const start = new Date(data.startTime);
    const end = new Date(data.endTime);
    return start < end;
  },
  {
    message: 'End time must be after start time',
    path: ['endTime'],
  }
);

export const UpdateAppointmentSchema = z.object({
  customerId: z.string().uuid('Invalid customer ID').optional().nullable(),
  staffId: z.string().uuid('Invalid staff ID').optional().nullable(),
  startTime: z.string().datetime({ message: 'Invalid start time' }).or(z.date()).optional(),
  endTime: z.string().datetime({ message: 'Invalid end time' }).or(z.date()).optional(),
  title: z.string().max(200).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  status: AppointmentStatusEnum.optional(),
}).refine(
  (data) => {
    if (data.startTime && data.endTime) {
      const start = new Date(data.startTime);
      const end = new Date(data.endTime);
      return start < end;
    }
    return true;
  },
  {
    message: 'End time must be after start time',
    path: ['endTime'],
  }
);

export type CreateAppointmentInput = z.infer<typeof CreateAppointmentSchema>;
export type UpdateAppointmentInput = z.infer<typeof UpdateAppointmentSchema>;

// ============================================
// FILTER VALIDATORS
// ============================================

export const StaffFiltersSchema = z.object({
  isActive: z.boolean().optional(),
  search: z.string().optional(),
});

export const AppointmentFiltersSchema = z.object({
  startDate: z.string().datetime().or(z.date()).optional(),
  endDate: z.string().datetime().or(z.date()).optional(),
  staffId: z.string().uuid().optional(),
  customerId: z.string().uuid().optional(),
  status: AppointmentStatusEnum.optional(),
  search: z.string().optional(),
});

export type StaffFilters = z.infer<typeof StaffFiltersSchema>;
export type AppointmentFilters = z.infer<typeof AppointmentFiltersSchema>;

// ============================================
// VALIDATION HELPERS
// ============================================

export function validateCreateStaff(data: unknown): CreateStaffInput {
  return CreateStaffSchema.parse(data);
}

export function validateUpdateStaff(data: unknown): UpdateStaffInput {
  return UpdateStaffSchema.parse(data);
}

export function validateCreateAppointment(data: unknown): CreateAppointmentInput {
  return CreateAppointmentSchema.parse(data);
}

export function validateUpdateAppointment(data: unknown): UpdateAppointmentInput {
  return UpdateAppointmentSchema.parse(data);
}
