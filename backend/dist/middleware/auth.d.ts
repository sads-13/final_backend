import { Request, Response, NextFunction } from 'express';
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
export declare const verifyStudentToken: (req: AuthRequest, res: Response, next: NextFunction) => void;
export declare const verifyAdminToken: (req: AuthRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map