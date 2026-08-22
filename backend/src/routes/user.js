import { Router } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

// Fields the client is allowed to update on their own profile
const ALLOWED_UPDATE_FIELDS = [
  'firstName',
  'lastName',
  'phone',
  'country',
  'city',
  'bio',
  'photoUrl',
  'language',
];

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get the current authenticated user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: User not found
 */
router.get('/me', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userWithoutPassword } = user;

    return res.json({ user: userWithoutPassword });
  } catch (err) {
    console.error('Get user error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /users/me:
 *   put:
 *     summary: Update the current user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               phone:
 *                 type: string
 *               country:
 *                 type: string
 *               city:
 *                 type: string
 *               bio:
 *                 type: string
 *               photoUrl:
 *                 type: string
 *               language:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated user profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: No valid fields provided
 *       401:
 *         description: Not authenticated
 */
router.put('/me', async (req, res) => {
  try {
    // Only pick allowed fields from the request body
    const data = {};
    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (req.body[field] !== undefined) {
        data[field] = req.body[field];
      }
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update' });
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data,
    });

    const { password, ...userWithoutPassword } = user;

    return res.json({ user: userWithoutPassword });
  } catch (err) {
    console.error('Update user error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /users/me:
 *   delete:
 *     summary: Delete the current user's account
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: User deleted successfully
 *       401:
 *         description: Not authenticated
 */
router.delete('/me', async (req, res) => {
  try {
    await prisma.user.delete({
      where: { id: req.userId },
    });

    return res.status(204).send();
  } catch (err) {
    console.error('Delete user error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /users/me/saved-cities:
 *   get:
 *     summary: Get all cities saved by the current user
 *     tags: [SavedCities]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of saved cities
 *       401:
 *         description: Not authenticated
 */
router.get('/me/saved-cities', async (req, res) => {
  try {
    const savedCities = await prisma.savedCity.findMany({
      where: { userId: req.userId },
      include: {
        city: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ savedCities });
  } catch (err) {
    console.error('Get saved cities error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
