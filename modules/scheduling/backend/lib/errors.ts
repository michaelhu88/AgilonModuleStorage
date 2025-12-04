export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR',
    details?: Record<string, unknown>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 400, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    const message = id ? `${resource} with ID ${id} not found` : `${resource} not found`;
    super(message, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 409, 'CONFLICT', details);
    this.name = 'ConflictError';
  }
}

export class OverlapError extends ValidationError {
  constructor(staffName: string, startTime: Date, endTime: Date) {
    super(
      `Staff member "${staffName}" already has an appointment during this time slot`,
      { staffName, startTime: startTime.toISOString(), endTime: endTime.toISOString() }
    );
    this.name = 'OverlapError';
  }
}

export class InvalidStatusTransitionError extends ValidationError {
  constructor(currentStatus: string, targetStatus: string) {
    super(
      `Cannot change appointment status from ${currentStatus} to ${targetStatus}`,
      { currentStatus, targetStatus }
    );
    this.name = 'InvalidStatusTransitionError';
  }
}

export function formatErrorResponse(error: unknown): {
  success: false;
  error: { code: string; message: string; details?: Record<string, unknown> };
} {
  if (error instanceof AppError) {
    return {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    };
  }

  if (error instanceof Error) {
    return {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: error.message,
      },
    };
  }

  return {
    success: false,
    error: {
      code: 'UNKNOWN_ERROR',
      message: 'An unknown error occurred',
    },
  };
}
