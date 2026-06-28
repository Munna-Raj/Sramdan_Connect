import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';

// @desc    Get all users
// @route   GET /api/users
export const getUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 10 } = req.query;
  const query = {};

  if (role) query.role = role;
  if (search) {
    query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [users, total] = await Promise.all([
    User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
    User.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: users.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    users,
  });
});

// @desc    Get single user
// @route   GET /api/users/:id
export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, user });
});

// @desc    Update user
// @route   PUT /api/users/:id
export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  const { fullName, phone, role, isSuspended } = req.body;
  if (fullName) user.fullName = fullName;
  if (phone) user.phone = phone;
  if (role && req.user.role === 'admin') user.role = role;
  if (isSuspended !== undefined && req.user.role === 'admin') user.isSuspended = isSuspended;

  await user.save();
  res.json({ success: true, user });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  if (user.role === 'admin') {
    throw new AppError('Cannot delete admin user', 400);
  }

  await user.deleteOne();
  res.json({ success: true, message: 'User deleted successfully' });
});

// @desc    Suspend user
// @route   PUT /api/users/:id/suspend
export const suspendUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  user.isSuspended = true;
  await user.save();

  res.json({ success: true, message: 'User suspended', user });
});

// @desc    Unsuspend user
// @route   PUT /api/users/:id/unsuspend
export const unsuspendUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  user.isSuspended = false;
  await user.save();

  res.json({ success: true, message: 'User unsuspended', user });
});
