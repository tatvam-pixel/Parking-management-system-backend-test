import { Router } from 'express';
import { enterParking, exitParking, getRecords } from '../controllers/parkingController.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();
router.post('/entry', enterParking);
router.post('/exit/:id', validateObjectId, exitParking);
router.get('/records', getRecords);
export default router;
