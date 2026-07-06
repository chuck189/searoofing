import { Request, Response } from 'express';
import prisma from '../prisma.js';
import PDFDocument from 'pdfkit';

// Existing imports and functions...

export const getSales = async (req: Request, res: Response) => {
  try {
    const sales = await prisma.sale.findMany({
      include: {
        items: { include: { product: true } },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sales' });
  }
};

export const createSale = async (req: Request, res: Response) => {
  try {
    const { customerName, customerPhone, items } = req.body;
    const createdById = req.user?.id;

    let totalAmount = 0;
    const saleItemsData = items.map((item: any) => {
      const total = item.quantity * item.unitPrice;
      totalAmount += total;
      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total,
      };
    });

    const invoiceNumber = `INV-${new Date().getTime().toString().slice(-6)}`;

    const sale = await prisma.sale.create({
      data: {
        invoiceNumber,
        customerName,
        customerPhone,
        totalAmount,
        createdById,
        items: {
          create: saleItemsData,
        },
      },
      include: {
        items: true,
      },
    });

    res.status(201).json(sale);
  } catch (error) {
    console.error('Create sale error:', error);
    res.status(500).json({ error: 'Failed to create sale' });
  }
};

export const confirmSale = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;

    const sale = await prisma.sale.update({
      where: { id },
      data: { status: 'CONFIRMED' },
      include: { items: true },
    });

    for (const item of sale.items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stockQuantity: { decrement: item.quantity } },
      });

      await prisma.inventoryTransaction.create({
        data: {
          productId: item.productId,
          type: 'SALE_DEDUCT',
          quantity: item.quantity,
          remarks: `Sale deduction for invoice ${sale.invoiceNumber}`,
          userId: sale.createdById,
        }
      });
    }

    res.json(sale);
  } catch (error) {
    res.status(500).json({ error: 'Failed to confirm sale' });
  }
};

export const generateInvoicePDF = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;

    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
      },
    });

    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Invoice-${sale.invoiceNumber}.pdf`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('RoofMaster', { align: 'center' });
    doc.fontSize(10).text('123 Industrial Area, Lusaka, Zambia', { align: 'center' });
    doc.moveDown();

    // Invoice Info
    doc.fontSize(14).text(`INVOICE: ${sale.invoiceNumber}`);
    doc.fontSize(10).text(`Date: ${new Date(sale.createdAt).toLocaleDateString()}`);
    doc.text(`Status: ${sale.status}`);
    doc.moveDown();

    // Customer Info
    doc.text(`Customer Name: ${sale.customerName || 'N/A'}`);
    if (sale.customerPhone) {
        doc.text(`Customer Phone: ${sale.customerPhone}`);
    }
    doc.moveDown();

    // Table Header
    const tableTop = doc.y;
    doc.font('Helvetica-Bold');
    doc.text('Item', 50, tableTop);
    doc.text('Qty', 300, tableTop);
    doc.text('Unit Price', 380, tableTop);
    doc.text('Total', 480, tableTop);

    doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();
    doc.font('Helvetica');

    let currentY = tableTop + 25;

    // Items
    sale.items.forEach(item => {
        doc.text(item.product.name, 50, currentY);
        doc.text(item.quantity.toString(), 300, currentY);
        doc.text(item.unitPrice.toFixed(2), 380, currentY);
        doc.text(item.total.toFixed(2), 480, currentY);
        currentY += 20;
    });

    doc.moveTo(50, currentY).lineTo(550, currentY).stroke();
    currentY += 15;

    // Totals
    doc.font('Helvetica-Bold');
    doc.text('Grand Total (ZMW):', 350, currentY);
    doc.text(sale.totalAmount.toFixed(2), 480, currentY);

    currentY += 20;
    doc.text('Amount Paid:', 350, currentY);
    doc.text(sale.amountPaid.toFixed(2), 480, currentY);

    currentY += 20;
    doc.text('Balance Due:', 350, currentY);
    doc.text((sale.totalAmount - sale.amountPaid).toFixed(2), 480, currentY);

    doc.end();

  } catch (error) {
    console.error('PDF Generation error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to generate PDF' });
    }
  }
};