import { Router } from 'express';
import { createSlot, deleteSlot, getSlot, getSlots, updateSlot } from '../controllers/slotController.js';
import requireAdmin from '../middleware/requireAdmin.js';
import optionalAuth from '../middleware/optionalAuth.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();
router.route('/').get(optionalAuth, getSlots).post(requireAdmin, createSlot);
router.route('/:id').get(optionalAuth, validateObjectId, getSlot).put(requireAdmin, validateObjectId, updateSlot).delete(requireAdmin, validateObjectId, deleteSlot);
export default router;
