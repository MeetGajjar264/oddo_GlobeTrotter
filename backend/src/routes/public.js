import { Router } from 'express';
import { getPublicTrip } from '../controllers/publicController.js';

const router = Router();

/**
 * @swagger
 * /public/trips/{token}:
 *   get:
 *     summary: View a shared public trip
 *     tags: [TripShare]
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Public trip details
 *       404:
 *         description: Trip share not found or inactive
 */
router.get('/trips/:token', getPublicTrip);

export default router;
