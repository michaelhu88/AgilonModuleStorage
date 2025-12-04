import React from 'react';
import { Calendar, Users, Clock } from 'lucide-react';
import Button from './Button';

interface EmptyStateProps {
  icon?: 'calendar' | 'users' | 'clock';
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export default function EmptyState({ icon = 'calendar', title, description, action }: EmptyStateProps) {
  const icons = {
    calendar: Calendar,
    users: Users,
    clock: Clock,
  };

  const Icon = icons[icon];

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-background-tertiary flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-foreground-muted" />
      </div>
      <h3 className="text-lg font-semibold text-foreground-primary mb-2">{title}</h3>
      {description && (
        <p className="text-foreground-muted max-w-md mb-6">{description}</p>
      )}
      {action && (
        <Button onClick={action.onClick}>{action.label}</Button>
      )}
    </div>
  );
}
