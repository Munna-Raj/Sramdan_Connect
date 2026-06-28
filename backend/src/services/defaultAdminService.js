import User from '../models/User.js';

const DEFAULT_ADMIN = {
  fullName: 'System Admin',
  email: (process.env.DEFAULT_ADMIN_EMAIL || 'Admin@gmail.com').toLowerCase(),
  phone: process.env.DEFAULT_ADMIN_PHONE || '9800000000',
  password: process.env.DEFAULT_ADMIN_PASSWORD || 'Admin955@',
};

export const ensureDefaultAdmin = async () => {
  const admin = await User.findOne({ email: DEFAULT_ADMIN.email }).select('+password');

  if (!admin) {
    await User.create({
      ...DEFAULT_ADMIN,
      role: 'admin',
    });
    console.log(`Default admin created for ${DEFAULT_ADMIN.email}`);
    return;
  }

  let shouldSave = false;

  if (admin.role !== 'admin') {
    admin.role = 'admin';
    shouldSave = true;
  }

  if (admin.isSuspended) {
    admin.isSuspended = false;
    shouldSave = true;
  }

  const passwordMatches = await admin.matchPassword(DEFAULT_ADMIN.password);
  if (!passwordMatches) {
    admin.password = DEFAULT_ADMIN.password;
    shouldSave = true;
  }

  if (shouldSave) {
    await admin.save();
    console.log(`Default admin credentials refreshed for ${DEFAULT_ADMIN.email}`);
  }
};
