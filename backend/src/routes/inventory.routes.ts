import { Router } from 'express';
import multer from 'multer';
import { getTransactions, createTransaction } from '../controllers/inventory.controller.js';
import { exportInventory, importInventory } from '../controllers/inventoryExport.controller.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/transactions', getTransactions);
router.post('/transactions', createTransaction);

router.get('/export', exportInventory);
router.post('/import', upload.single('file'), importInventory);

export default router;