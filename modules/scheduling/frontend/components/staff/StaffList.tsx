import React from 'react';
import { MoreVertical, Edit, Trash2, Calendar } from 'lucide-react';
import { Staff } from '../../types';
import { Badge } from '../common';

interface StaffListProps {
  staff: Staff[];
  onEdit: (staff: Staff) => void;
  onDelete: (staff: Staff) => void;
  onViewSchedule: (staff: Staff) => void;
}

export default function StaffList({ staff, onEdit, onDelete, onViewSchedule }: StaffListProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-background-tertiary">
            <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">Name</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">Role</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">Contact</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">Status</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">Appointments</th>
            <th className="text-right py-3 px-4 text-sm font-medium text-foreground-muted">Actions</th>
          </tr>
        </thead>
        <tbody>
          {staff.map((member) => (
            <tr
              key={member.id}
              className="border-b border-background-tertiary hover:bg-background-tertiary/50 transition-colors"
            >
              <td className="py-3 px-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: member.color || '#3B82F6' }}
                  />
                  <span className="font-medium text-foreground-primary">{member.name}</span>
                </div>
              </td>
              <td className="py-3 px-4 text-foreground-secondary">
                {member.role || '-'}
              </td>
              <td className="py-3 px-4">
                <div className="text-sm">
                  {member.email && (
                    <div className="text-foreground-secondary">{member.email}</div>
                  )}
                  {member.phone && (
                    <div className="text-foreground-muted">{member.phone}</div>
                  )}
                  {!member.email && !member.phone && (
                    <span className="text-foreground-muted">-</span>
                  )}
                </div>
              </td>
              <td className="py-3 px-4">
                <Badge variant={member.isActive ? 'success' : 'default'}>
                  {member.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </td>
              <td className="py-3 px-4 text-foreground-secondary">
                {member._count?.appointments || 0}
              </td>
              <td className="py-3 px-4">
                <div className="flex justify-end gap-1">
                  <button
                    onClick={() => onViewSchedule(member)}
                    className="p-2 rounded-lg text-foreground-muted hover:bg-background-tertiary hover:text-foreground-primary transition-colors"
                    title="View Schedule"
                  >
                    <Calendar className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onEdit(member)}
                    className="p-2 rounded-lg text-foreground-muted hover:bg-background-tertiary hover:text-foreground-primary transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(member)}
                    className="p-2 rounded-lg text-foreground-muted hover:bg-background-tertiary hover:text-accent-danger transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
