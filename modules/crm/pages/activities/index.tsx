import React, { useEffect, useState } from 'react';
import { Layout } from '@/frontend/components/layout';
import { Button, Card, CardHeader, Input, Textarea, Modal, EmptyState, PageLoader, Badge, ActivityTypeBadge, TaskStatusBadge } from '@/frontend/components/common';
import { useActivityStore, useContactStore, useCompanyStore, useDealStore } from '@/frontend/store';
import { CreateActivityInput, ActivityType, Activity } from '@/frontend/types';
import { Plus, Search, ClipboardList, Calendar, Building2, User, Briefcase, CheckCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { format } from 'date-fns';

const ACTIVITY_TYPES: { value: ActivityType | ''; label: string }[] = [
  { value: '', label: 'All Types' },
  { value: 'NOTE', label: 'Notes' },
  { value: 'TASK', label: 'Tasks' },
  { value: 'CALL', label: 'Calls' },
  { value: 'MEETING', label: 'Meetings' },
];

export default function ActivitiesPage() {
  const { activities, upcomingTasks, overdueTasks, isLoading, fetchActivities, fetchUpcomingTasks, fetchOverdueTasks, createActivity, completeTask } = useActivityStore();
  const { contacts, fetchContacts } = useContactStore();
  const { companies, fetchCompanies } = useCompanyStore();
  const { deals, fetchDeals } = useDealStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<ActivityType | ''>('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'tasks'>('all');
  const [newActivity, setNewActivity] = useState<CreateActivityInput>({
    type: 'NOTE',
    content: '',
  });

  useEffect(() => {
    fetchActivities();
    fetchUpcomingTasks();
    fetchOverdueTasks();
    fetchContacts();
    fetchCompanies();
    fetchDeals();
  }, []);

  useEffect(() => {
    fetchActivities({
      type: typeFilter || undefined,
    });
  }, [typeFilter]);

  const handleCreateActivity = async () => {
    try {
      await createActivity({
        ...newActivity,
        contactId: newActivity.contactId || undefined,
        companyId: newActivity.companyId || undefined,
        dealId: newActivity.dealId || undefined,
        dueDate: newActivity.dueDate || undefined,
      });
      toast.success('Activity created successfully');
      setIsCreateModalOpen(false);
      setNewActivity({ type: 'NOTE', content: '' });
      fetchActivities({ type: typeFilter || undefined });
      if (newActivity.type === 'TASK') {
        fetchUpcomingTasks();
      }
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleCompleteTask = async (activityId: string) => {
    try {
      await completeTask(activityId);
      toast.success('Task completed');
      fetchUpcomingTasks();
      fetchOverdueTasks();
      fetchActivities({ type: typeFilter || undefined });
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const getRelatedEntityLink = (activity: Activity) => {
    if (activity.deal) {
      return (
        <Link href={`/deals/${activity.deal.id}`} className="flex items-center text-xs text-accent-primary hover:underline">
          <Briefcase className="w-3 h-3 mr-1" />
          {activity.deal.title}
        </Link>
      );
    }
    if (activity.contact) {
      return (
        <Link href={`/contacts/${activity.contact.id}`} className="flex items-center text-xs text-accent-primary hover:underline">
          <User className="w-3 h-3 mr-1" />
          {activity.contact.firstName} {activity.contact.lastName}
        </Link>
      );
    }
    if (activity.company) {
      return (
        <Link href={`/companies/${activity.company.id}`} className="flex items-center text-xs text-accent-primary hover:underline">
          <Building2 className="w-3 h-3 mr-1" />
          {activity.company.name}
        </Link>
      );
    }
    return null;
  };

  const filteredActivities = activities.filter((activity) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      activity.content.toLowerCase().includes(query) ||
      activity.contact?.firstName.toLowerCase().includes(query) ||
      activity.contact?.lastName.toLowerCase().includes(query) ||
      activity.company?.name.toLowerCase().includes(query) ||
      activity.deal?.title.toLowerCase().includes(query)
    );
  });

  if (isLoading && activities.length === 0) {
    return (
      <Layout title="Activities">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title="Activities">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
              <Input
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              className="px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ActivityType | '')}
            >
              {ACTIVITY_TYPES.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => setIsCreateModalOpen(true)}>
            Add Activity
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex items-center space-x-4 border-b border-background-tertiary">
          <button
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'all'
                ? 'border-accent-primary text-accent-primary'
                : 'border-transparent text-foreground-muted hover:text-foreground-primary'
            }`}
            onClick={() => setActiveTab('all')}
          >
            All Activities
          </button>
          <button
            className={`pb-3 text-sm font-medium border-b-2 transition-colors flex items-center ${
              activeTab === 'tasks'
                ? 'border-accent-primary text-accent-primary'
                : 'border-transparent text-foreground-muted hover:text-foreground-primary'
            }`}
            onClick={() => setActiveTab('tasks')}
          >
            Tasks
            {(upcomingTasks.length + overdueTasks.length) > 0 && (
              <Badge variant="warning" className="ml-2">
                {upcomingTasks.length + overdueTasks.length}
              </Badge>
            )}
          </button>
        </div>

        {activeTab === 'all' ? (
          /* All Activities */
          filteredActivities.length === 0 ? (
            <Card className="p-6">
              <EmptyState
                title="No activities yet"
                description="Get started by adding your first activity"
                icon={<ClipboardList className="w-8 h-8" />}
                action={{
                  label: 'Add Activity',
                  onClick: () => setIsCreateModalOpen(true),
                }}
              />
            </Card>
          ) : (
            <Card>
              <div className="divide-y divide-background-tertiary">
                {filteredActivities.map((activity) => (
                  <div key={activity.id} className="p-4 hover:bg-background-tertiary/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-accent-primary" />
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <ActivityTypeBadge type={activity.type} />
                            {activity.type === 'TASK' && activity.status && (
                              <TaskStatusBadge status={activity.status} />
                            )}
                            <span className="text-xs text-foreground-muted">
                              {format(new Date(activity.createdAt), 'MMM d, yyyy h:mm a')}
                            </span>
                          </div>
                          <p className="text-sm text-foreground-primary mb-2">{activity.content}</p>
                          <div className="flex items-center space-x-4">
                            {getRelatedEntityLink(activity)}
                            {activity.dueDate && (
                              <span className="flex items-center text-xs text-foreground-muted">
                                <Calendar className="w-3 h-3 mr-1" />
                                Due: {format(new Date(activity.dueDate), 'MMM d, yyyy')}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {activity.type === 'TASK' && activity.status !== 'completed' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCompleteTask(activity.id)}
                        >
                          <CheckCircle className="w-4 h-4 text-accent-success" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )
        ) : (
          /* Tasks Tab */
          <div className="space-y-6">
            {/* Overdue Tasks */}
            {overdueTasks.length > 0 && (
              <Card>
                <CardHeader
                  title="Overdue Tasks"
                  subtitle={`${overdueTasks.length} task(s)`}
                />
                <div className="divide-y divide-background-tertiary">
                  {overdueTasks.map((task) => (
                    <div key={task.id} className="p-4 bg-accent-danger/5">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <Clock className="w-4 h-4 text-accent-danger mt-0.5" />
                          <div>
                            <p className="text-sm text-foreground-primary mb-1">{task.content}</p>
                            <div className="flex items-center space-x-4">
                              {getRelatedEntityLink(task)}
                              {task.dueDate && (
                                <span className="flex items-center text-xs text-accent-danger">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  Due: {format(new Date(task.dueDate), 'MMM d, yyyy')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleCompleteTask(task.id)}
                        >
                          Complete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Upcoming Tasks */}
            <Card>
              <CardHeader
                title="Upcoming Tasks"
                subtitle={`${upcomingTasks.length} task(s)`}
              />
              {upcomingTasks.length === 0 ? (
                <div className="p-6">
                  <p className="text-sm text-foreground-muted text-center">No upcoming tasks</p>
                </div>
              ) : (
                <div className="divide-y divide-background-tertiary">
                  {upcomingTasks.map((task) => (
                    <div key={task.id} className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-accent-warning" />
                          <div>
                            <p className="text-sm text-foreground-primary mb-1">{task.content}</p>
                            <div className="flex items-center space-x-4">
                              {getRelatedEntityLink(task)}
                              {task.dueDate && (
                                <span className="flex items-center text-xs text-foreground-muted">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  Due: {format(new Date(task.dueDate), 'MMM d, yyyy')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleCompleteTask(task.id)}
                        >
                          Complete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Add Activity"
        size="lg"
      >
        <div className="space-y-4">
          <div className="w-full">
            <label className="block text-sm font-medium text-foreground-secondary mb-1.5">Type</label>
            <select
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
              value={newActivity.type}
              onChange={(e) => setNewActivity({ ...newActivity, type: e.target.value as ActivityType })}
            >
              <option value="NOTE">Note</option>
              <option value="TASK">Task</option>
              <option value="CALL">Call</option>
              <option value="MEETING">Meeting</option>
            </select>
          </div>
          <Textarea
            label="Content"
            rows={4}
            value={newActivity.content}
            onChange={(e) => setNewActivity({ ...newActivity, content: e.target.value })}
            required
          />
          {newActivity.type === 'TASK' && (
            <Input
              label="Due Date"
              type="date"
              value={newActivity.dueDate || ''}
              onChange={(e) => setNewActivity({ ...newActivity, dueDate: e.target.value })}
            />
          )}
          <div className="grid grid-cols-3 gap-4">
            <div className="w-full">
              <label className="block text-sm font-medium text-foreground-secondary mb-1.5">Contact</label>
              <select
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                value={newActivity.contactId || ''}
                onChange={(e) => setNewActivity({ ...newActivity, contactId: e.target.value || undefined })}
              >
                <option value="">None</option>
                {contacts.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    {contact.firstName} {contact.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-full">
              <label className="block text-sm font-medium text-foreground-secondary mb-1.5">Company</label>
              <select
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                value={newActivity.companyId || ''}
                onChange={(e) => setNewActivity({ ...newActivity, companyId: e.target.value || undefined })}
              >
                <option value="">None</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-full">
              <label className="block text-sm font-medium text-foreground-secondary mb-1.5">Deal</label>
              <select
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                value={newActivity.dealId || ''}
                onChange={(e) => setNewActivity({ ...newActivity, dealId: e.target.value || undefined })}
              >
                <option value="">None</option>
                {deals.map((deal) => (
                  <option key={deal.id} value={deal.id}>
                    {deal.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateActivity}
              disabled={!newActivity.content}
            >
              Create Activity
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
