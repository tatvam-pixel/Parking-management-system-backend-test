import { Router } from 'express';
import { createSlot, deleteSlot, getSlot, getSlots, updateSlot } from '../controllers/slotController.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();
router.route('/').get(getSlots).post(createSlot);
router.route('/:id').get(validateObjectId, getSlot).put(validateObjectId, updateSlot).delete(validateObjectId, deleteSlot);
export default router;
