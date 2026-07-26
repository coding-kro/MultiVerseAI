import { Router } from 'express';
import {
  createOrder,
  verifyPayment,
} from '../controllers/billing.controller.js';

export const router = Router();

router.post('/create', createOrder);
router.post('/verify', verifyPayment);
