import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';
import { sendTokenResponse } from '../utils/generateToken.js';
import { getResetPasswordToken, hashToken } from '../utils/cryptoUtils.js';
import { sendPasswordResetEmail } from '../services/emailService.js';

// @desc    Register user
// @route   POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, role } = req.body;
  const normalizedEmail = email?.toLowerCase();
  const defaultAdminEmail = (process.env.DEFAULT_ADMIN_EMAIL || 'Admin@gmail.com').toLowerCase();

  if (normalizedEmail === defaultAdminEmail) {
    throw new AppError('This email is reserved for admin login', 400);
  }

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('Email already registered', 400);
  }

  // Prevent self-registration as admin
  const userRole = role === 'admin' ? 'volunteer' : role || 'volunteer';

  const user = await User.create({
    fullName,
    email: normalizedEmail,
    phone,
    password,
    role: userRole,
  });

  sendTokenResponse(user, 201, res);
});

// @desc    Login user
// @route   POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  if (user.isSuspended) {
    throw new AppError('Your account has been suspended', 403);
  }

  sendTokenResponse(user, 200, res);
});

// @desc    Get current user
// @route   GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user });
});

// @desc    Logout (client-side token removal)
// @route   POST /api/auth/logout
export const logout = asyncHandler(async (_req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return res.json({
      success: true,
      message: 'If email exists, reset link has been sent',
    });
  }

  const { resetToken, hashedToken, expire } = getResetPasswordToken();
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpire = expire;
  await user.save();

  await sendPasswordResetEmail(user.email, resetToken);

  res.json({
    success: true,
    message: 'If email exists, reset link has been sent',
    ...(process.env.NODE_ENV === 'development' && { resetToken }),
  });
});

// @desc    Reset password
// @route   POST /api/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = hashToken(req.body.token);
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res);
});

// @desc    Change password
// @route   PUT /api/auth/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const { currentPassword, newPassword } = req.body;

  if (!(await user.matchPassword(currentPassword))) {
    throw new AppError('Current password is incorrect', 400);
  }

  user.password = newPassword;
  await user.save();

  sendTokenResponse(user, 200, res);
});

// @desc    Update profile
// @route   PUT /api/auth/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, phone, avatar } = req.body;
  const user = await User.findById(req.user._id);

  if (fullName) user.fullName = fullName;
  if (phone) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;

  await user.save();

  res.json({ success: true, user });
});
