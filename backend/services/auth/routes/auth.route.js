import { Router } from 'express';
import {
  deductCredits,
  loginUserController,
  logoutUserController,
  updateUserPayment,
} from '../controllers/auth.controller.js';

export const router = Router();

router.post('/login', loginUserController);
router.get('/logout', logoutUserController);
router.post('/update-plan', updateUserPayment);
router.post('/deduct-credits', deductCredits);
