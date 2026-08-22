import { Router } from 'express';
import validate from '../middleware/validate.js';
import { updateItineraryActivity, deleteItineraryActivity } from '../controllers/itineraryActivityController.js';
import { updateItineraryActivitySchema } from '../validators/itineraryActivity.validator.js';

const router = Router();

/**
 * @swagger
 * /itinerary-activities/{id}:
 *   put:
 *     summary: Update an itinerary activity (OWNER or EDITOR only)
 *     tags: [ItineraryActivities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               scheduledDate:
 *                 type: string
 *                 format: date-time
 *               startTime:
 *                 type: string
 *                 format: time
 *               endTime:
 *                 type: string
 *                 format: time
 *               position:
 *                 type: integer
 *               estimatedCost:
 *                 type: number
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Activity updated
 *       400:
 *         description: Invalid fields
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Activity not found
 */
router.put('/:id', validate(updateItineraryActivitySchema), updateItineraryActivity);

/**
 * @swagger
 * /itinerary-activities/{id}:
 *   delete:
 *     summary: Delete an itinerary activity (OWNER or EDITOR only)
 *     tags: [ItineraryActivities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Activity deleted
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Activity not found
 */
router.delete('/:id', deleteItineraryActivity);

export default router;
