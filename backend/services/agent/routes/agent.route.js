import { Router } from 'express';
import { agent } from '../controllers/agent.controller.js';

export const router = Router();

router.post('/chat', agent);
