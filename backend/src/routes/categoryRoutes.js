import express from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getCategories);

router.post('/', protect, authorize('admin', 'organizer'), createCategory);
router.use(protect, authorize('admin'));
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

export default router;
