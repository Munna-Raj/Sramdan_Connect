import crypto from 'crypto';

export const getResetPasswordToken = () => {
  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  const expire = Date.now() + 10 * 60 * 1000; // 10 minutes
  return { resetToken, hashedToken, expire };
};

export const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};
