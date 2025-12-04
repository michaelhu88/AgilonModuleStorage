import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Calendar,
  Clock,
  Users,
  LayoutDashboard,
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Calendar', icon: Calendar },
  { path: '/appointments', label: 'Appointments', icon: Clock },
  { path: '/staff', label: 'Staff', icon: Users },
];

export default function Sidebar() {
  const router = useRouter();

  const isActive = (path: string) => {
    if (path === '/') {
      return router.pathname === '/';
    }
    return router.pathname.startsWith(path);
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-background-secondary border-r border-background-tertiary flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-background-tertiary">
        <Calendar className="w-8 h-8 text-accent-primary mr-3" />
        <span className="text-xl font-semibold text-foreground-primary">Scheduling</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-3">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const active = isActive(item.path);

            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  className={`
                    flex items-center px-3 py-2.5 rounded-lg text-sm font-medium
                    transition-colors duration-200
                    ${active
                      ? 'bg-accent-primary text-white'
                      : 'text-foreground-secondary hover:bg-background-tertiary hover:text-foreground-primary'
                    }
                  `}
                >
                  {IconComponent && <IconComponent className="w-5 h-5 mr-3" />}
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-background-tertiary">
        <p className="text-xs text-foreground-muted text-center">
          Agilon Scheduling v1.0.0
        </p>
      </div>
    </aside>
  );
}
