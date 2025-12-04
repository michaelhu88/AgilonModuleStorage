import type { NextApiRequest, NextApiResponse } from 'next';
import { getAccounts, createAccount } from '@/backend/services/accountService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const { type, isActive, search, parentId } = req.query;

      const filters = {
        type: type as string | undefined,
        isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
        search: search as string | undefined,
        parentId: parentId === 'null' ? null : (parentId as string | undefined),
      };

      const accounts = await getAccounts(filters as any);
      return res.status(200).json({ success: true, data: accounts });
    }

    if (req.method === 'POST') {
      const account = await createAccount(req.body);
      return res.status(201).json({ success: true, data: account });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
