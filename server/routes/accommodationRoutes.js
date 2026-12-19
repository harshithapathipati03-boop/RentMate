import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createAccommodation,
  joinAccommodation,
  getMyAccommodations,
} from '../controllers/accommodationController.js';

const router = Router();

router.post('/create', protect, createAccommodation);
router.post('/join', protect, joinAccommodation);
router.get('/my', protect, getMyAccommodations);

export default router;