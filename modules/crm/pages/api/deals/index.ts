import type { NextApiRequest, NextApiResponse } from 'next';
import { getDeals, getDealsByStage, getDealsSummary, createDeal } from '@/backend/services/dealService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const { stageId, companyId, contactId, ownerId, search, isOpen, view } = req.query;

      // Special view modes
      if (view === 'pipeline') {
        const stages = await getDealsByStage();
        return res.status(200).json({ success: true, data: stages });
      }

      if (view === 'summary') {
        const summary = await getDealsSummary();
        return res.status(200).json({ success: true, data: summary });
      }

      const filters = {
        stageId: stageId as string | undefined,
        companyId: companyId as string | undefined,
        contactId: contactId as string | undefined,
        ownerId: ownerId as string | undefined,
        search: search as string | undefined,
        isOpen: isOpen === 'true' ? true : isOpen === 'false' ? false : undefined,
      };

      const deals = await getDeals(filters);
      return res.status(200).json({ success: true, data: deals });
    }

    if (req.method === 'POST') {
      const deal = await createDeal(req.body);
      return res.status(201).json({ success: true, data: deal });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
