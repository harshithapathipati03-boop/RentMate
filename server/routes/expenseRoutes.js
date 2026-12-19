import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createExpense,
  getAccommodationExpenses,
  updateExpense,
  deleteExpense,
} from '../controllers/expenseController.js';

const router = Router();

router.post('/:accommodationId', protect, createExpense);
router.get('/:accommodationId', protect, getAccommodationExpenses);
router.put('/:accommodationId/:expenseId', protect, updateExpense);
router.delete('/:accommodationId/:expenseId', protect, deleteExpense);

export default router;