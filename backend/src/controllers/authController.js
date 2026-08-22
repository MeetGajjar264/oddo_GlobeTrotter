import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import prisma from '../lib/prisma.js';

export const signup = async (req, res) => {
  const { email, password, firstName, lastName } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      password: passwordHash,
      firstName,
      lastName: lastName || null,
      role: 'USER',
    },
  });

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

  const { password: _, ...userWithoutPassword } = user;

  return res.status(201).json({ token, user: userWithoutPassword });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

  const { password: _, ...userWithoutPassword } = user;

  return res.json({ token, user: userWithoutPassword });
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  // Always return the same response to avoid leaking registered emails
  const genericMessage = 'If that email is registered, a reset link has been sent.';

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.json({ message: genericMessage });
  }

  // Generate a random token and hash it before storing
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  await prisma.passwordResetToken.create({
    data: {
      tokenHash,
      userId: user.id,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    },
  });

  // In production, send this via email. For hackathon, just log it.
  console.log(`[Password Reset] Token for ${email}: ${rawToken}`);

  return res.json({ message: genericMessage });
};

export const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });

  if (!resetToken) {
    return res.status(400).json({ error: 'Invalid or expired reset token' });
  }

  if (resetToken.usedAt) {
    return res.status(400).json({ error: 'Reset token has already been used' });
  }

  if (resetToken.expiresAt < new Date()) {
    return res.status(400).json({ error: 'Reset token has expired' });
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  // Update user password and mark token as used in a transaction
  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: { password: passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() },
    }),
  ]);

  return res.json({ message: 'Password has been reset successfully' });
};
