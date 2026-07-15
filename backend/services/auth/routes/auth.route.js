import { Router } from 'express';
import {
  loginUserController,
  logoutUserController,
} from '../controllers/auth.controller.js';

export const router = Router();

router.post('/login', loginUserController);
router.get('/logout', logoutUserController);
