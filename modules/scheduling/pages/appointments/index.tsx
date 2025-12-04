import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Filter } from 'lucide-react';
import { Layout } from '@/frontend/components/layout';
import { AppointmentTable, AppointmentForm } from '@/frontend/components/appointments';
import { StaffSelector } from '@/frontend/components/staff';
import { Card, CardHeader, Button, Modal, EmptyState, LoadingOverlay, Select } from '@/frontend/components/common';
import { useAppointmentStore } from '@/frontend/store';
import { Appointment, AppointmentStatus, CreateAppointmentInput } from '@/frontend/types';

const statusOptions = [
  { value: '', label: 'All Statuses' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'NO_SHOW', label: 'No Show' },
];

export default function AppointmentsPage() {
  const {
    appointments,
    isLoading,
    error,
    filters,
    fetchAppointments,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    confirmAppointment,
    startAppointment,
    completeAppointment,
    cancelAppointment,
    markNoShow,
    setFilters,
    clearError,
  } = useAppointmentStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      clearError();
    }
  }, [error, clearError]);

  const handleAddAppointment = () => {
    setEditingAppointment(null);
    setIsModalOpen(true);
  };

  const handleEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setIsModalOpen(true);
  };

  const handleDelete = async (appointment: Appointment) => {
    if (!confirm('Are you sure you want to delete this appointment?')) {
      return;
    }

    try {
      await deleteAppointment(appointment.id);
      toast.success('Appointment deleted');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleStatusChange = async (appointment: Appointment, status: AppointmentStatus) => {
    try {
      switch (status) {
        case 'CONFIRMED':
          await confirmAppointment(appointment.id);
          toast.success('Appointment confirmed');
          break;
        case 'IN_PROGRESS':
          await startAppointment(appointment.id);
          toast.success('Appointment started');
          break;
        case 'COMPLETED':
          await completeAppointment(appointment.id);
          toast.success('Appointment completed');
          break;
        case 'CANCELLED':
          await cancelAppointment(appointment.id);
          toast.success('Appointment cancelled');
          break;
        case 'NO_SHOW':
          await markNoShow(appointment.id);
          toast.success('Marked as no-show');
          break;
      }
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleSubmit = async (data: CreateAppointmentInput) => {
    setIsSubmitting(true);
    try {
      if (editingAppointment) {
        await updateAppointment(editingAppointment.id, data);
        toast.success('Appointment updated');
      } else {
        await createAppointment(data);
        toast.success('Appointment created');
      }
      setIsModalOpen(false);
      setEditingAppointment(null);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingAppointment(null);
  };

  const handleFilterChange = (key: string, value: string | null) => {
    setFilters({ [key]: value || undefined });
    fetchAppointments({ ...filters, [key]: value || undefined });
  };

  return (
    <Layout title="Appointments">
      <Card>
        <CardHeader
          title="All Appointments"
          subtitle={`${appointments.length} appointment${appointments.length !== 1 ? 's' : ''}`}
          action={
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => setShowFilters(!showFilters)}
                icon={<Filter className="w-4 h-4" />}
              >
                Filters
              </Button>
              <Button onClick={handleAddAppointment} icon={<Plus className="w-4 h-4" />}>
                New Appointment
              </Button>
            </div>
          }
        />

        {/* Filters */}
        {showFilters && (
          <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-background-tertiary/50 rounded-lg">
            <StaffSelector
              value={filters.staffId || ''}
              onChange={(value) => handleFilterChange('staffId', value)}
              placeholder="All Staff"
              showAllOption
            />
            <Select
              options={statusOptions}
              value={filters.status || ''}
              onChange={(value) => handleFilterChange('status', value)}
              placeholder="All Statuses"
            />
          </div>
        )}

        {isLoading ? (
          <LoadingOverlay message="Loading appointments..." />
        ) : appointments.length === 0 ? (
          <EmptyState
            icon="calendar"
            title="No appointments"
            description="Create your first appointment to get started."
            action={{
              label: 'New Appointment',
              onClick: handleAddAppointment,
            }}
          />
        ) : (
          <AppointmentTable
            appointments={appointments}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        )}
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingAppointment ? 'Edit Appointment' : 'New Appointment'}
        size="md"
      >
        <AppointmentForm
          initialValues={
            editingAppointment
              ? {
                  customerId: editingAppointment.customerId || undefined,
                  staffId: editingAppointment.staffId || undefined,
                  startTime: editingAppointment.startTime,
                  endTime: editingAppointment.endTime,
                  title: editingAppointment.title || undefined,
                  notes: editingAppointment.notes || undefined,
                  status: editingAppointment.status,
                }
              : undefined
          }
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isLoading={isSubmitting}
        />
      </Modal>
    </Layout>
  );
}
