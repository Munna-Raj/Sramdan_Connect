import express from 'express';
import {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  suspendUser,
  unsuspendUser,
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('admin'), getUsers);
router.get('/:id', getUser);
router.put('/:id', updateUser);
router.delete('/:id', authorize('admin'), deleteUser);
router.put('/:id/suspend', authorize('admin'), suspendUser);
router.put('/:id/unsuspend', authorize('admin'), unsuspendUser);

export default router;
