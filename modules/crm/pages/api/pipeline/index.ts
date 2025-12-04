import type { NextApiRequest, NextApiResponse } from 'next';
import { getPipelineStages, createPipelineStage } from '@/backend/services/pipelineService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const stages = await getPipelineStages();
      return res.status(200).json({ success: true, data: stages });
    }

    if (req.method === 'POST') {
      const stage = await createPipelineStage(req.body);
      return res.status(201).json({ success: true, data: stage });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
