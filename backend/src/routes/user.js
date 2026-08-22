import { Router } from 'express';
import {
  getCurrentUser,
  updateCurrentUser,
  deleteCurrentUser,
  getSavedCities,
} from '../controllers/userController.js';

const router = Router();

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
router.get('/me', getCurrentUser);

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
router.put('/me', updateCurrentUser);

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
router.delete('/me', deleteCurrentUser);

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
router.get('/me/saved-cities', getSavedCities);

export default router;
