import { Router } from 'express';
import validate from '../middleware/validate.js';
import { updateSegment, deleteSegment } from '../controllers/segmentController.js';
import { updateSegmentSchema } from '../validators/segment.validator.js';

const router = Router();

/**
 * @swagger
 * /segments/{id}:
 *   put:
 *     summary: Update a travel segment (OWNER or EDITOR only)
 *     tags: [TravelSegments]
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
 *               fromStopId:
 *                 type: string
 *                 format: uuid
 *               toStopId:
 *                 type: string
 *                 format: uuid
 *               transportType:
 *                 type: string
 *                 enum: [FLIGHT, TRAIN, BUS, CAR, FERRY, OTHER]
 *               departureAt:
 *                 type: string
 *                 format: date-time
 *               arrivalAt:
 *                 type: string
 *                 format: date-time
 *               estimatedCost:
 *                 type: number
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Segment updated
 *       400:
 *         description: Invalid input or stops
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Segment not found
 */
router.put('/:id', validate(updateSegmentSchema), updateSegment);

/**
 * @swagger
 * /segments/{id}:
 *   delete:
 *     summary: Delete a travel segment (OWNER or EDITOR only)
 *     tags: [TravelSegments]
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
 *         description: Segment deleted
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Segment not found
 */
router.delete('/:id', deleteSegment);

export default router;
