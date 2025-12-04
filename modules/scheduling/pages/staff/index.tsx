import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { Layout } from '@/frontend/components/layout';
import { StaffList, StaffForm } from '@/frontend/components/staff';
import { Card, CardHeader, Button, Modal, EmptyState, LoadingOverlay } from '@/frontend/components/common';
import { useStaffStore } from '@/frontend/store';
import { Staff, CreateStaffInput } from '@/frontend/types';

export default function StaffPage() {
  const router = useRouter();
  const {
    staff,
    isLoading,
    error,
    fetchStaff,
    createStaff,
    updateStaff,
    deleteStaff,
    clearError,
  } = useStaffStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      clearError();
    }
  }, [error, clearError]);

  const handleAddStaff = () => {
    setEditingStaff(null);
    setIsModalOpen(true);
  };

  const handleEdit = (staffMember: Staff) => {
    setEditingStaff(staffMember);
    setIsModalOpen(true);
  };

  const handleDelete = async (staffMember: Staff) => {
    if (!confirm(`Are you sure you want to delete ${staffMember.name}?`)) {
      return;
    }

    try {
      await deleteStaff(staffMember.id);
      toast.success('Staff member deleted');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleViewSchedule = (staffMember: Staff) => {
    router.push(`/?staffId=${staffMember.id}`);
  };

  const handleSubmit = async (data: CreateStaffInput) => {
    setIsSubmitting(true);
    try {
      if (editingStaff) {
        await updateStaff(editingStaff.id, data);
        toast.success('Staff member updated');
      } else {
        await createStaff(data);
        toast.success('Staff member added');
      }
      setIsModalOpen(false);
      setEditingStaff(null);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingStaff(null);
  };

  return (
    <Layout title="Staff">
      <Card>
        <CardHeader
          title="Staff Members"
          subtitle={`${staff.length} staff member${staff.length !== 1 ? 's' : ''}`}
          action={
            <Button onClick={handleAddStaff} icon={<Plus className="w-4 h-4" />}>
              Add Staff
            </Button>
          }
        />

        {isLoading ? (
          <LoadingOverlay message="Loading staff..." />
        ) : staff.length === 0 ? (
          <EmptyState
            icon="users"
            title="No staff members"
            description="Add your first staff member to start scheduling appointments."
            action={{
              label: 'Add Staff',
              onClick: handleAddStaff,
            }}
          />
        ) : (
          <StaffList
            staff={staff}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onViewSchedule={handleViewSchedule}
          />
        )}
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingStaff ? 'Edit Staff Member' : 'Add Staff Member'}
      >
        <StaffForm
          initialValues={editingStaff || undefined}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isLoading={isSubmitting}
        />
      </Modal>
    </Layout>
  );
}
