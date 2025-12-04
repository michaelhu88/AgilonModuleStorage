import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Select, Button } from '../common';
import { Account, AccountType, CreateAccountInput } from '../../types';

const accountSchema = z.object({
  code: z.string().min(1, 'Account code is required'),
  name: z.string().min(1, 'Account name is required'),
  type: z.enum(['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE']),
  description: z.string().optional(),
  parentId: z.string().optional(),
});

type AccountFormData = z.infer<typeof accountSchema>;

interface AccountFormProps {
  account?: Account;
  accounts?: Account[];
  onSubmit: (data: CreateAccountInput) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const accountTypeOptions = [
  { value: 'ASSET', label: 'Asset' },
  { value: 'LIABILITY', label: 'Liability' },
  { value: 'EQUITY', label: 'Equity' },
  { value: 'INCOME', label: 'Income' },
  { value: 'EXPENSE', label: 'Expense' },
];

export default function AccountForm({
  account,
  accounts = [],
  onSubmit,
  onCancel,
  loading = false,
}: AccountFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      code: account?.code || '',
      name: account?.name || '',
      type: account?.type || 'ASSET',
      description: account?.description || '',
      parentId: account?.parentId || '',
    },
  });

  const selectedType = watch('type');

  // Filter parent accounts by selected type
  const parentOptions = accounts
    .filter((a) => a.type === selectedType && a.id !== account?.id)
    .map((a) => ({
      value: a.id,
      label: `${a.code} - ${a.name}`,
    }));

  const handleFormSubmit = async (data: AccountFormData) => {
    await onSubmit({
      ...data,
      parentId: data.parentId || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Account Code"
          {...register('code')}
          error={errors.code?.message}
          placeholder="e.g., 1000"
          disabled={!!account}
        />
        <Select
          label="Account Type"
          {...register('type')}
          options={accountTypeOptions}
          error={errors.type?.message}
          disabled={!!account}
        />
      </div>

      <Input
        label="Account Name"
        {...register('name')}
        error={errors.name?.message}
        placeholder="e.g., Cash"
      />

      <Input
        label="Description"
        {...register('description')}
        error={errors.description?.message}
        placeholder="Optional description"
      />

      {parentOptions.length > 0 && (
        <Select
          label="Parent Account (Optional)"
          {...register('parentId')}
          options={parentOptions}
          placeholder="Select parent account"
        />
      )}

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {account ? 'Update Account' : 'Create Account'}
        </Button>
      </div>
    </form>
  );
}
