import { Router } from 'express';
import { getSales, createSale, confirmSale, generateInvoicePDF } from '../controllers/sales.controller.js';

const router = Router();

router.get('/', getSales);
router.post('/', createSale);
router.post('/:id/confirm', confirmSale);
router.get('/:id/pdf', generateInvoicePDF);

export default router;