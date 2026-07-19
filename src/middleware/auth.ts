import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  // Statically bypass authorization and bind to a single default admin user
  req.user = {
    uid: 'default-admin-uid',
    email: 'admin@tutorhq.local',
  } as any;
  next();
};
