import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { format } from 'date-fns';
import { Button, Input, Textarea, Select } from '../common';
import { StaffSelector } from '../staff';
import { CreateAppointmentInput, Contact } from '../../types';

interface AppointmentFormProps {
  initialValues?: Partial<CreateAppointmentInput & { status?: string }>;
  onSubmit: (data: CreateAppointmentInput) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  contacts?: Contact[];
}

export default function AppointmentForm({
  initialValues,
  onSubmit,
  onCancel,
  isLoading,
  contacts = [],
}: AppointmentFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateAppointmentInput>({
    defaultValues: {
      customerId: initialValues?.customerId || '',
      staffId: initialValues?.staffId || '',
      startTime: initialValues?.startTime
        ? format(new Date(initialValues.startTime), "yyyy-MM-dd'T'HH:mm")
        : '',
      endTime: initialValues?.endTime
        ? format(new Date(initialValues.endTime), "yyyy-MM-dd'T'HH:mm")
        : '',
      title: initialValues?.title || '',
      notes: initialValues?.notes || '',
    },
  });

  const startTime = watch('startTime');

  // Auto-set end time to 1 hour after start time if not set
  useEffect(() => {
    if (startTime && !initialValues?.endTime) {
      const start = new Date(startTime);
      start.setHours(start.getHours() + 1);
      setValue('endTime', format(start, "yyyy-MM-dd'T'HH:mm"));
    }
  }, [startTime, setValue, initialValues?.endTime]);

  const handleFormSubmit = async (data: CreateAppointmentInput) => {
    const payload = {
      ...data,
      startTime: new Date(data.startTime as string).toISOString(),
      endTime: new Date(data.endTime as string).toISOString(),
      customerId: data.customerId || undefined,
      staffId: data.staffId || undefined,
    };
    await onSubmit(payload);
  };

  const contactOptions = contacts.map((c) => ({
    value: c.id,
    label: `${c.firstName} ${c.lastName}`,
  }));

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Title"
        placeholder="e.g., 60-min Massage, Deep Tissue"
        error={errors.title?.message}
        {...register('title')}
      />

      <Controller
        name="staffId"
        control={control}
        render={({ field }) => (
          <StaffSelector
            label="Staff Member"
            value={field.value as string}
            onChange={(value) => field.onChange(value || '')}
            error={errors.staffId?.message}
            placeholder="Select staff member (optional)"
          />
        )}
      />

      {contacts.length > 0 && (
        <Controller
          name="customerId"
          control={control}
          render={({ field }) => (
            <Select
              label="Customer"
              options={contactOptions}
              value={field.value as string}
              onChange={(value) => field.onChange(value || '')}
              placeholder="Select customer (optional)"
            />
          )}
        />
      )}

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Start Time"
          type="datetime-local"
          error={errors.startTime?.message}
          {...register('startTime', { required: 'Start time is required' })}
        />

        <Input
          label="End Time"
          type="datetime-local"
          error={errors.endTime?.message}
          {...register('endTime', { required: 'End time is required' })}
        />
      </div>

      <Textarea
        label="Notes"
        placeholder="Additional notes..."
        rows={3}
        {...register('notes')}
      />

      <div className="flex justify-end gap-3 pt-4 border-t border-background-tertiary">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isLoading}>
          {initialValues?.startTime ? 'Save Changes' : 'Create Appointment'}
        </Button>
      </div>
    </form>
  );
}
