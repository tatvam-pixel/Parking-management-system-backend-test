import { Router } from 'express';
import { getCurrentAdmin, login } from '../controllers/adminController.js';
import requireAdmin from '../middleware/requireAdmin.js';

const router = Router();

router.post('/login', login);
router.get('/me', requireAdmin, getCurrentAdmin);

export default router;
