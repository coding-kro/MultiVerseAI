import { Router } from 'express';
import { loginUserController } from '../controllers/auth.controller.js';

export const router = Router();

router.post('/login', loginUserController);
