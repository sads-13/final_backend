import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  student?: {
    batchNumber: string;
    category: string;
    gender: string;
  };
  admin?: {
    id: string;
    role: string;
  };
}

export const verifyStudentToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ success: false, message: 'No token provided' });
    return;
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      batchNumber: string;
      category: string;
      gender: string;
    };
    req.student = decoded;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

export const verifyAdminToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ success: false, message: 'No admin token provided' });
    return;
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_ADMIN_SECRET!) as { id: string; role: string };
    req.admin = decoded;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid admin token' });
  }
};
