import type { NextApiRequest, NextApiResponse } from 'next';
import { getActivities, getRecentActivities, getUpcomingTasks, getOverdueTasks, createActivity } from '@/backend/services/activityService';
import { formatErrorResponse } from '@/backend/lib/errors';
import { ActivityType } from '@prisma/client';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const { type, contactId, companyId, dealId, status, view, limit } = req.query;

      // Special view modes
      if (view === 'recent') {
        const activities = await getRecentActivities(limit ? parseInt(limit as string) : 10);
        return res.status(200).json({ success: true, data: activities });
      }

      if (view === 'upcoming-tasks') {
        const tasks = await getUpcomingTasks(limit ? parseInt(limit as string) : 10);
        return res.status(200).json({ success: true, data: tasks });
      }

      if (view === 'overdue-tasks') {
        const tasks = await getOverdueTasks();
        return res.status(200).json({ success: true, data: tasks });
      }

      const filters = {
        type: type as ActivityType | undefined,
        contactId: contactId as string | undefined,
        companyId: companyId as string | undefined,
        dealId: dealId as string | undefined,
        status: status as string | undefined,
      };

      const activities = await getActivities(filters);
      return res.status(200).json({ success: true, data: activities });
    }

    if (req.method === 'POST') {
      const activity = await createActivity(req.body);
      return res.status(201).json({ success: true, data: activity });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
