import type { NextApiRequest, NextApiResponse } from 'next';
import { getStaff, createStaff } from '@/backend/services/staffService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const { isActive, search } = req.query;

      const filters = {
        isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
        search: search as string | undefined,
      };

      const staff = await getStaff(filters);
      return res.status(200).json({ success: true, data: staff });
    }

    if (req.method === 'POST') {
      const staff = await createStaff(req.body);
      return res.status(201).json({ success: true, data: staff });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
