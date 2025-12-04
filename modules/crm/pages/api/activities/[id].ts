import type { NextApiRequest, NextApiResponse } from 'next';
import { getActivityById, updateActivity, deleteActivity, completeTask } from '@/backend/services/activityService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id, action } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'ID is required' } });
  }

  try {
    if (req.method === 'GET') {
      const activity = await getActivityById(id);
      return res.status(200).json({ success: true, data: activity });
    }

    if (req.method === 'PUT') {
      const activity = await updateActivity(id, req.body);
      return res.status(200).json({ success: true, data: activity });
    }

    if (req.method === 'POST') {
      // Handle complete action
      if (action === 'complete') {
        const activity = await completeTask(id);
        return res.status(200).json({ success: true, data: activity });
      }
      return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'Invalid action' } });
    }

    if (req.method === 'DELETE') {
      await deleteActivity(id);
      return res.status(200).json({ success: true, data: { deleted: true } });
    }

    res.setHeader('Allow', ['GET', 'PUT', 'POST', 'DELETE']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
