import { Router } from 'express';
import { enterParking, exitParking, getRecords } from '../controllers/parkingController.js';
import requireAuth from '../middleware/requireAuth.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();
router.post('/entry', requireAuth, enterParking);
router.post('/exit/:id', requireAuth, validateObjectId, exitParking);
router.get('/records', requireAuth, getRecords);
export default router;
