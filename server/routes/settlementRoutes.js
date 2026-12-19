import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createSettlement,
  getAccommodationSettlements,
  deleteSettlement,
} from '../controllers/settlementController.js';

const router = Router();

router.post('/:accommodationId', protect, createSettlement);
router.get('/:accommodationId', protect, getAccommodationSettlements);
router.delete('/:accommodationId/:settlementId', protect, deleteSettlement);

export default router;