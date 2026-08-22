import { Router } from 'express';
import validate from '../middleware/validate.js';
import { updateStop, deleteStop, addItineraryActivity } from '../controllers/stopController.js';
import { updateStopSchema, addItineraryActivitySchema } from '../validators/stop.validator.js';

const router = Router();

/**
 * @swagger
 * /stops/{id}:
 *   put:
 *     summary: Update a trip stop (OWNER or EDITOR only)
 *     tags: [Stops]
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
 *               cityId:
 *                 type: string
 *                 format: uuid
 *               position:
 *                 type: integer
 *               arrivalDate:
 *                 type: string
 *                 format: date-time
 *               departureDate:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Stop updated
 *       400:
 *         description: Invalid input or position already taken
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Stop not found
 */
router.put('/:id', validate(updateStopSchema), updateStop);

/**
 * @swagger
 * /stops/{id}:
 *   delete:
 *     summary: Delete a trip stop (OWNER or EDITOR only)
 *     tags: [Stops]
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
 *         description: Stop deleted
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Stop not found
 */
router.delete('/:id', deleteStop);

/**
 * @swagger
 * /stops/{stopId}/itinerary-activities:
 *   post:
 *     summary: Add an activity to a trip stop
 *     tags: [ItineraryActivities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: stopId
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
 *             required: [activityId]
 *             properties:
 *               activityId:
 *                 type: string
 *                 format: uuid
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
 *       201:
 *         description: Activity added to itinerary
 *       400:
 *         description: Missing fields
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Stop not found
 */
router.post('/:stopId/itinerary-activities', validate(addItineraryActivitySchema), addItineraryActivity);

export default router;
