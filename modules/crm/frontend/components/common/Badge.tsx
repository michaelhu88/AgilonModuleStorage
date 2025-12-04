import React from 'react';
import { ActivityType } from '../../types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export default function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  const variantStyles = {
    default: 'bg-background-tertiary text-foreground-secondary',
    success: 'bg-green-500/20 text-green-400',
    warning: 'bg-yellow-500/20 text-yellow-400',
    danger: 'bg-red-500/20 text-red-400',
    info: 'bg-blue-500/20 text-blue-400',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  );
}

interface StageStatusBadgeProps {
  isWon: boolean;
  isLost: boolean;
  name: string;
}

export function StageStatusBadge({ isWon, isLost, name }: StageStatusBadgeProps) {
  if (isWon) return <Badge variant="success">{name}</Badge>;
  if (isLost) return <Badge variant="danger">{name}</Badge>;
  return <Badge variant="info">{name}</Badge>;
}

interface ActivityTypeBadgeProps {
  type: ActivityType;
}

export function ActivityTypeBadge({ type }: ActivityTypeBadgeProps) {
  const config: Record<ActivityType, { variant: BadgeProps['variant']; label: string }> = {
    NOTE: { variant: 'default', label: 'Note' },
    TASK: { variant: 'warning', label: 'Task' },
    CALL: { variant: 'info', label: 'Call' },
    MEETING: { variant: 'success', label: 'Meeting' },
  };

  const { variant, label } = config[type];
  return <Badge variant={variant}>{label}</Badge>;
}

interface TaskStatusBadgeProps {
  status: string | null;
}

export function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  if (status === 'completed') {
    return <Badge variant="success">Completed</Badge>;
  }
  return <Badge variant="warning">Pending</Badge>;
}
