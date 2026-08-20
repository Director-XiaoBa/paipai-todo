import { Request, Response, NextFunction } from 'express';
export interface AuthRequest extends Request {
    userId?: number;
    isAdmin?: boolean;
}
export declare function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void;
