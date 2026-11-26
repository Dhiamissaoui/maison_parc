import { Router } from 'express';
import { getStats } from '../controllers/equipmentController.js';

const router = Router();

router.get('/', getStats);

export default router;
