import { Router } from 'express';
import { getDispatches, createDispatch, approveDispatch } from '../controllers/dispatch.controller.js';

const router = Router();

router.get('/', getDispatches);
router.post('/', createDispatch);
router.post('/:id/approve', approveDispatch);

export default router;