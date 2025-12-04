import type { NextApiRequest, NextApiResponse } from 'next';
import { getPipelineStageById, updatePipelineStage, deletePipelineStage } from '@/backend/services/pipelineService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'ID is required' } });
  }

  try {
    if (req.method === 'GET') {
      const stage = await getPipelineStageById(id);
      return res.status(200).json({ success: true, data: stage });
    }

    if (req.method === 'PUT') {
      const stage = await updatePipelineStage(id, req.body);
      return res.status(200).json({ success: true, data: stage });
    }

    if (req.method === 'DELETE') {
      await deletePipelineStage(id);
      return res.status(200).json({ success: true, data: { deleted: true } });
    }

    res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
