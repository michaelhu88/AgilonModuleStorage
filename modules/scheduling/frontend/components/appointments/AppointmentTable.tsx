import React from 'react';
import { format } from 'date-fns';
import { Edit, Trash2, MoreVertical, Check, X, Play, AlertTriangle } from 'lucide-react';
import { Appointment, AppointmentStatus } from '../../types';
import { StatusBadge } from '../common';

interface AppointmentTableProps {
  appointments: Appointment[];
  onEdit: (appointment: Appointment) => void;
  onDelete: (appointment: Appointment) => void;
  onStatusChange: (appointment: Appointment, status: AppointmentStatus) => void;
}

export default function AppointmentTable({
  appointments,
  onEdit,
  onDelete,
  onStatusChange,
}: AppointmentTableProps) {
  const getNextActions = (status: AppointmentStatus) => {
    const actions: { status: AppointmentStatus; label: string; icon: React.ReactNode; variant: 'success' | 'danger' | 'warning' }[] = [];

    switch (status) {
      case 'SCHEDULED':
        actions.push({ status: 'CONFIRMED', label: 'Confirm', icon: <Check className="w-3 h-3" />, variant: 'success' });
        actions.push({ status: 'CANCELLED', label: 'Cancel', icon: <X className="w-3 h-3" />, variant: 'danger' });
        break;
      case 'CONFIRMED':
        actions.push({ status: 'IN_PROGRESS', label: 'Start', icon: <Play className="w-3 h-3" />, variant: 'success' });
        actions.push({ status: 'CANCELLED', label: 'Cancel', icon: <X className="w-3 h-3" />, variant: 'danger' });
        actions.push({ status: 'NO_SHOW', label: 'No Show', icon: <AlertTriangle className="w-3 h-3" />, variant: 'warning' });
        break;
      case 'IN_PROGRESS':
        actions.push({ status: 'COMPLETED', label: 'Complete', icon: <Check className="w-3 h-3" />, variant: 'success' });
        actions.push({ status: 'NO_SHOW', label: 'No Show', icon: <AlertTriangle className="w-3 h-3" />, variant: 'warning' });
        break;
    }

    return actions;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-background-tertiary">
            <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">Date & Time</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">Title</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">Staff</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">Customer</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">Status</th>
            <th className="text-right py-3 px-4 text-sm font-medium text-foreground-muted">Actions</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((appointment) => {
            const nextActions = getNextActions(appointment.status);
            const isTerminal = ['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(appointment.status);

            return (
              <tr
                key={appointment.id}
                className="border-b border-background-tertiary hover:bg-background-tertiary/50 transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="text-sm">
                    <div className="font-medium text-foreground-primary">
                      {format(new Date(appointment.startTime), 'MMM d, yyyy')}
                    </div>
                    <div className="text-foreground-muted">
                      {format(new Date(appointment.startTime), 'h:mm a')} -{' '}
                      {format(new Date(appointment.endTime), 'h:mm a')}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="text-foreground-primary">{appointment.title || '-'}</span>
                  {appointment.notes && (
                    <p className="text-sm text-foreground-muted truncate max-w-xs">
                      {appointment.notes}
                    </p>
                  )}
                </td>
                <td className="py-3 px-4">
                  {appointment.staff ? (
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: appointment.staff.color || '#3B82F6' }}
                      />
                      <span className="text-foreground-secondary">{appointment.staff.name}</span>
                    </div>
                  ) : (
                    <span className="text-foreground-muted">Unassigned</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  {appointment.customer ? (
                    <span className="text-foreground-secondary">
                      {appointment.customer.firstName} {appointment.customer.lastName}
                    </span>
                  ) : (
                    <span className="text-foreground-muted">Walk-in</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <StatusBadge status={appointment.status} />
                </td>
                <td className="py-3 px-4">
                  <div className="flex justify-end gap-1">
                    {nextActions.map((action) => (
                      <button
                        key={action.status}
                        onClick={() => onStatusChange(appointment, action.status)}
                        className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                          action.variant === 'success'
                            ? 'text-green-400 hover:bg-green-500/20'
                            : action.variant === 'danger'
                            ? 'text-red-400 hover:bg-red-500/20'
                            : 'text-yellow-400 hover:bg-yellow-500/20'
                        }`}
                        title={action.label}
                      >
                        {action.icon}
                      </button>
                    ))}
                    {!isTerminal && (
                      <button
                        onClick={() => onEdit(appointment)}
                        className="p-2 rounded-lg text-foreground-muted hover:bg-background-tertiary hover:text-foreground-primary transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    )}
                    {!isTerminal && (
                      <button
                        onClick={() => onDelete(appointment)}
                        className="p-2 rounded-lg text-foreground-muted hover:bg-background-tertiary hover:text-accent-danger transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
