import React from 'react';
import { Bell, Settings, User } from 'lucide-react';

interface HeaderProps {
  title?: string;
}

export default function Header({ title }: HeaderProps) {
  return (
    <header className="h-16 bg-background-secondary border-b border-background-tertiary flex items-center justify-between px-6">
      <div>
        {title && (
          <h1 className="text-xl font-semibold text-foreground-primary">{title}</h1>
        )}
      </div>

      <div className="flex items-center space-x-4">
        <button className="p-2 rounded-lg text-foreground-secondary hover:bg-background-tertiary hover:text-foreground-primary transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <button className="p-2 rounded-lg text-foreground-secondary hover:bg-background-tertiary hover:text-foreground-primary transition-colors">
          <Settings className="w-5 h-5" />
        </button>
        <button className="p-2 rounded-lg text-foreground-secondary hover:bg-background-tertiary hover:text-foreground-primary transition-colors">
          <User className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
