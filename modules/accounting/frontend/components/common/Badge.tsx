import React from 'react';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  className?: string;
}

export default function Badge({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}: BadgeProps) {
  const variantStyles = {
    default: 'bg-background-tertiary text-foreground-secondary',
    success: 'bg-green-500/20 text-green-400',
    warning: 'bg-amber-500/20 text-amber-400',
    danger: 'bg-red-500/20 text-red-400',
    info: 'bg-blue-500/20 text-blue-400',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };

  return (
    <span
      className={`
        inline-flex items-center font-medium rounded-full
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

// Predefined status badges
export function TransactionStatusBadge({ status }: { status: string }) {
  const variants: Record<string, BadgeVariant> = {
    DRAFT: 'default',
    POSTED: 'success',
    VOIDED: 'danger',
  };

  return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
}

export function InvoiceStatusBadge({ status }: { status: string }) {
  const variants: Record<string, BadgeVariant> = {
    DRAFT: 'default',
    SENT: 'info',
    PAID: 'success',
    PARTIAL: 'warning',
    OVERDUE: 'danger',
    CANCELLED: 'danger',
  };

  return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
}

export function AccountTypeBadge({ type }: { type: string }) {
  const variants: Record<string, BadgeVariant> = {
    ASSET: 'info',
    LIABILITY: 'warning',
    EQUITY: 'success',
    INCOME: 'success',
    EXPENSE: 'danger',
  };

  return <Badge variant={variants[type] || 'default'} size="sm">{type}</Badge>;
}
