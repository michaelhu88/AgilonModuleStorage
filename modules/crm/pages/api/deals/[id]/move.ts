import type { NextApiRequest, NextApiResponse } from 'next';
import { moveDealToStage } from '@/backend/services/dealService';
import { formatErrorResponse, ValidationError } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'ID is required' } });
  }

  try {
    if (req.method === 'POST') {
      const { stageId } = req.body;

      if (!stageId) {
        throw new ValidationError('Stage ID is required');
      }

      const deal = await moveDealToStage(id, stageId);
      return res.status(200).json({ success: true, data: deal });
    }

    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
