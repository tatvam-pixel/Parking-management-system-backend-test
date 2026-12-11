import { Router } from 'express';
import { createSlot, deleteSlot, getSlot, getSlots, updateSlot } from '../controllers/slotController.js';
import requireAdmin from '../middleware/requireAdmin.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();
router.route('/').get(getSlots).post(requireAdmin, createSlot);
router.route('/:id').get(validateObjectId, getSlot).put(requireAdmin, validateObjectId, updateSlot).delete(requireAdmin, validateObjectId, deleteSlot);
export default router;
