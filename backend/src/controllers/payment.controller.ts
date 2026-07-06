import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { MobileMoneyService } from '../services/payment.service.js';

export const processPayment = async (req: Request, res: Response) => {
  try {
    const { saleId, amount, method, provider, phoneNumber } = req.body;

    const sale = await prisma.sale.findUnique({ where: { id: saleId } });
    if (!sale) return res.status(404).json({ error: 'Sale not found' });

    let transactionId = null; // using null instead of undefined
    let paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' = 'PENDING';

    if (method === 'MOBILE_MONEY' && provider && phoneNumber) {
      // Use our mock service to initiate USSD push
      const mmResult = await MobileMoneyService.requestPayment({
        phoneNumber,
        amount,
        provider,
        reference: sale.invoiceNumber,
      });

      if (mmResult.success) {
        transactionId = mmResult.transactionId || null;
        paymentStatus = 'COMPLETED'; // In a real app, this waits for a webhook
      } else {
        return res.status(400).json({ error: mmResult.message });
      }
    } else if (method === 'CASH') {
        paymentStatus = 'COMPLETED';
    }

    const payment = await prisma.payment.create({
      data: {
        saleId,
        amount,
        method,
        provider,
        transactionId,
        status: paymentStatus,
      },
    });

    if (paymentStatus === 'COMPLETED') {
      const updatedAmountPaid = sale.amountPaid + amount;
      const newStatus = updatedAmountPaid >= sale.totalAmount ? 'PAID' : sale.status;

      await prisma.sale.update({
        where: { id: saleId },
        data: {
          amountPaid: updatedAmountPaid,
          status: newStatus,
        },
      });
    }

    res.status(201).json(payment);
  } catch (error) {
    console.error('Process payment error:', error);
    res.status(500).json({ error: 'Failed to process payment' });
  }
};