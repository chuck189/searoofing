import { Request, Response } from 'express';
import prisma from '../prisma.js';

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Today's Sales Total (Amount Paid Today)
    const todaysPayments = await prisma.payment.aggregate({
      where: {
        status: 'COMPLETED',
        recordedAt: {
          gte: today,
        },
      },
      _sum: {
        amount: true,
      },
    });
    const todaysSalesAmount = todaysPayments._sum.amount || 0;

    // 2. Pending Dispatches
    const pendingDispatchesCount = await prisma.dispatch.count({
      where: {
        status: 'PENDING',
      },
    });

    // 3. Low Stock Alerts (Stock <= 10)
    const lowStockCount = await prisma.product.count({
      where: {
        stockQuantity: {
          lte: 10,
        },
      },
    });

    // 4. Recent Activity (Last 5 Sales/Dispatches combined into a simple list)
    const recentSales = await prisma.sale.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, invoiceNumber: true, totalAmount: true, createdAt: true, status: true },
    });

    res.json({
      todaysSalesAmount,
      pendingDispatchesCount,
      lowStockCount,
      recentSales,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};