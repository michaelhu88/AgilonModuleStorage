import React from 'react';
import { useForm } from 'react-hook-form';
import { Button, Input } from '../common';
import { CreateStaffInput } from '../../types';

interface StaffFormProps {
  initialValues?: Partial<CreateStaffInput>;
  onSubmit: (data: CreateStaffInput) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function StaffForm({ initialValues, onSubmit, onCancel, isLoading }: StaffFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateStaffInput>({
    defaultValues: {
      name: initialValues?.name || '',
      email: initialValues?.email || '',
      phone: initialValues?.phone || '',
      role: initialValues?.role || '',
      color: initialValues?.color || '#3B82F6',
    },
  });

  const handleFormSubmit = async (data: CreateStaffInput) => {
    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Name"
        placeholder="Enter staff name"
        error={errors.name?.message}
        {...register('name', { required: 'Name is required' })}
      />

      <Input
        label="Email"
        type="email"
        placeholder="Enter email address"
        error={errors.email?.message}
        {...register('email')}
      />

      <Input
        label="Phone"
        type="tel"
        placeholder="Enter phone number"
        error={errors.phone?.message}
        {...register('phone')}
      />

      <Input
        label="Role"
        placeholder="e.g., Therapist, Manager"
        error={errors.role?.message}
        {...register('role')}
      />

      <div>
        <label className="block text-sm font-medium text-foreground-secondary mb-1.5">
          Calendar Color
        </label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            className="w-10 h-10 rounded-lg border border-background-tertiary cursor-pointer"
            {...register('color')}
          />
          <span className="text-sm text-foreground-muted">
            Used for calendar display
          </span>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-background-tertiary">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isLoading}>
          {initialValues ? 'Save Changes' : 'Add Staff'}
        </Button>
      </div>
    </form>
  );
}
