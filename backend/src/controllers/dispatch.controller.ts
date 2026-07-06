import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { CCTVService } from '../services/cctv.service.js';

export const getDispatches = async (req: Request, res: Response) => {
  try {
    const dispatches = await prisma.dispatch.findMany({
      include: {
        sale: {
          select: { invoiceNumber: true, customerName: true }
        },
        cctvRecord: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Also get PAID sales that don't have a dispatch yet
    const pendingSales = await prisma.sale.findMany({
      where: {
        status: { in: ['PAID', 'CONFIRMED'] },
        dispatch: null
      },
      select: { id: true, invoiceNumber: true, customerName: true }
    });

    res.json({ dispatches, pendingSales });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dispatches' });
  }
};

export const createDispatch = async (req: Request, res: Response) => {
  try {
    const { saleId, driverName, vehicleReg } = req.body;

    const gatePassNumber = `GP-${new Date().getTime().toString().slice(-6)}`;

    const dispatch = await prisma.dispatch.create({
      data: {
        saleId,
        gatePassNumber,
        driverName,
        vehicleReg,
        status: 'PENDING',
      },
      include: { sale: true }
    });

    res.status(201).json(dispatch);
  } catch (error) {
    console.error('Create dispatch error:', error);
    res.status(500).json({ error: 'Failed to create dispatch' });
  }
};

export const approveDispatch = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;
    const approvedById = req.user?.id;

    // 1. Capture CCTV Snapshot
    const snapshotUrl = await CCTVService.captureSnapshot('Gate 1');

    // 2. Save CCTV Record
    const cctvRecord = await prisma.cCTVRecord.create({
      data: {
        snapshotUrl,
        cameraName: 'Gate 1',
      }
    });

    // 3. Update Dispatch
    const dispatch = await prisma.dispatch.update({
      where: { id },
      data: {
        status: 'APPROVED',
        approvedById,
        cctvRecordId: cctvRecord.id,
        dispatchedAt: new Date(),
      },
    });

    // 4. Update Sale Status
    await prisma.sale.update({
      where: { id: dispatch.saleId },
      data: { status: 'DISPATCHED' }
    });

    res.json(dispatch);
  } catch (error) {
    console.error('Approve dispatch error:', error);
    res.status(500).json({ error: 'Failed to approve dispatch' });
  }
};