import React from 'react';
import { FileQuestion } from 'lucide-react';
import Button from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-background-tertiary flex items-center justify-center mb-4">
        {icon || <FileQuestion className="w-8 h-8 text-foreground-muted" />}
      </div>
      <h3 className="text-lg font-medium text-foreground-primary mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-foreground-muted max-w-md mb-4">{description}</p>
      )}
      {action && (
        <Button onClick={action.onClick}>{action.label}</Button>
      )}
    </div>
  );
}
