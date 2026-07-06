import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma.js';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: any; // Replace with proper type later when auth is fully implemented
    }
  }
}

export const checkPermission = (requiredPermission: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // In a real app, you'd extract the user ID from a JWT token in the Authorization header.
      // For now, let's assume we have req.user from an auth middleware.
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          role: {
            include: {
              permissions: true,
            },
          },
        },
      });

      if (!user) {
        return res.status(401).json({ error: 'Unauthorized: User not found' });
      }

      const hasPermission = user.role.permissions.some(
        (permission: any) => permission.action === requiredPermission
      );

      if (!hasPermission) {
        return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
      }

      next();
    } catch (error) {
      console.error('RBAC Error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };
};