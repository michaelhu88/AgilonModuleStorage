import React, { useEffect, useState } from 'react';
import { Layout } from '@/frontend/components/layout';
import { Card, CardHeader, StatCard, PageLoader, Badge } from '@/frontend/components/common';
import { useDealStore, useActivityStore } from '@/frontend/store';
import { DealsSummary, Deal, Activity } from '@/frontend/types';
import { DollarSign, Users, TrendingUp, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

export default function Dashboard() {
  const { summary, fetchDealsSummary, isLoading: dealsLoading } = useDealStore();
  const {
    recentActivities,
    upcomingTasks,
    overdueTasks,
    fetchRecentActivities,
    fetchUpcomingTasks,
    fetchOverdueTasks,
    isLoading: activitiesLoading
  } = useActivityStore();

  const [dealsClosingThisMonth, setDealsClosingThisMonth] = useState<Deal[]>([]);

  useEffect(() => {
    fetchDealsSummary();
    fetchRecentActivities(5);
    fetchUpcomingTasks(5);
    fetchOverdueTasks();
  }, []);

  if (dealsLoading && !summary) {
    return (
      <Layout title="Dashboard">
        <PageLoader />
      </Layout>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <Layout title="Dashboard">
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Pipeline Value"
            value={formatCurrency(summary?.totalPipelineValue || 0)}
            icon={<DollarSign className="w-6 h-6" />}
          />
          <StatCard
            title="Open Deals"
            value={summary?.totalOpenDeals || 0}
            icon={<TrendingUp className="w-6 h-6" />}
          />
          <StatCard
            title="Won Deals"
            value={summary?.wonDealsCount || 0}
            subtitle={formatCurrency(summary?.wonDealsValue || 0)}
            icon={<CheckCircle className="w-6 h-6" />}
          />
          <StatCard
            title="Win Rate"
            value={`${summary?.winRate || 0}%`}
            icon={<Users className="w-6 h-6" />}
          />
        </div>

        {/* Pipeline Overview and Tasks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pipeline Overview */}
          <Card>
            <CardHeader
              title="Pipeline Overview"
              action={
                <Link href="/deals" className="text-sm text-accent-primary hover:underline">
                  View All
                </Link>
              }
            />
            <div className="p-6">
              {summary?.stages && summary.stages.length > 0 ? (
                <div className="space-y-4">
                  {summary.stages.filter(s => !s.isWon && !s.isLost).map((stage) => (
                    <div key={stage.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-foreground-primary">
                          {stage.name}
                        </span>
                        <Badge variant="info">{stage.dealCount}</Badge>
                      </div>
                      <span className="text-sm text-foreground-muted">
                        {formatCurrency(stage.totalValue)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-foreground-muted text-center py-4">
                  No pipeline data available
                </p>
              )}
            </div>
          </Card>

          {/* Upcoming Tasks */}
          <Card>
            <CardHeader
              title="Upcoming Tasks"
              subtitle={overdueTasks.length > 0 ? `${overdueTasks.length} overdue` : undefined}
              action={
                <Link href="/activities" className="text-sm text-accent-primary hover:underline">
                  View All
                </Link>
              }
            />
            <div className="p-6">
              {overdueTasks.length > 0 && (
                <div className="mb-4 p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                  <div className="flex items-center text-red-400 text-sm">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    {overdueTasks.length} overdue task(s)
                  </div>
                </div>
              )}
              {upcomingTasks.length > 0 ? (
                <div className="space-y-3">
                  {upcomingTasks.map((task) => (
                    <div key={task.id} className="flex items-start justify-between p-3 bg-background-tertiary rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground-primary truncate">
                          {task.content}
                        </p>
                        {task.deal && (
                          <p className="text-xs text-foreground-muted mt-1">
                            Deal: {task.deal.title}
                          </p>
                        )}
                      </div>
                      {task.dueDate && (
                        <div className="flex items-center text-xs text-foreground-muted ml-3">
                          <Clock className="w-3 h-3 mr-1" />
                          {format(new Date(task.dueDate), 'MMM d')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-foreground-muted text-center py-4">
                  No upcoming tasks
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* Recent Activities */}
        <Card>
          <CardHeader
            title="Recent Activities"
            action={
              <Link href="/activities" className="text-sm text-accent-primary hover:underline">
                View All
              </Link>
            }
          />
          <div className="p-6">
            {recentActivities.length > 0 ? (
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-accent-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground-primary">{activity.content}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant={
                          activity.type === 'NOTE' ? 'default' :
                          activity.type === 'TASK' ? 'warning' :
                          activity.type === 'CALL' ? 'info' : 'success'
                        }>
                          {activity.type}
                        </Badge>
                        {activity.contact && (
                          <span className="text-xs text-foreground-muted">
                            {activity.contact.firstName} {activity.contact.lastName}
                          </span>
                        )}
                        {activity.deal && (
                          <span className="text-xs text-foreground-muted">
                            {activity.deal.title}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-foreground-muted">
                      {format(new Date(activity.createdAt), 'MMM d, h:mm a')}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-foreground-muted text-center py-4">
                No recent activities
              </p>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
}
