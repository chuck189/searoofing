import { Request, Response } from 'express';
import prisma from '../prisma.js';

export const getTransactions = async (req: Request, res: Response) => {
  try {
    const transactions = await prisma.inventoryTransaction.findMany({
      include: { product: true, user: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
};

export const createTransaction = async (req: Request, res: Response) => {
  try {
    const { productId, type, quantity, remarks, cctvRecordId } = req.body;
    // req.user.id would be used here in a real app, hardcoding for now since auth is last step
    const userId = req.user?.id;

    const parsedQuantity = parseInt(quantity);

    // 1. Create the transaction
    const transaction = await prisma.inventoryTransaction.create({
      data: {
        productId,
        type,
        quantity: parsedQuantity,
        remarks,
        userId,
        cctvRecordId,
      },
    });

    // 2. Update product stock quantity based on transaction type
    let stockAdjustment = 0;
    if (type === 'RECEIVE' || type === 'ADJUST_UP' || type === 'RETURN') {
        stockAdjustment = parsedQuantity;
    } else if (type === 'SALE_DEDUCT' || type === 'ADJUST_DOWN') {
        stockAdjustment = -parsedQuantity;
    }

    if (stockAdjustment !== 0) {
        await prisma.product.update({
            where: { id: productId },
            data: {
                stockQuantity: {
                    increment: stockAdjustment
                }
            }
        });
    }

    res.status(201).json(transaction);
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ error: 'Failed to create inventory transaction' });
  }
};