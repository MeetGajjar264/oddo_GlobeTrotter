import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { getCallerRole } from '../lib/authUtils.js';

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
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const segment = await prisma.travelSegment.findUnique({ where: { id } });
    if (!segment) {
      return res.status(404).json({ error: 'Segment not found' });
    }

    const callerRole = await getCallerRole(segment.tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole === 'VIEWER') {
      return res.status(403).json({ error: 'Only owners and editors can edit segments' });
    }

    const allowed = ['fromStopId', 'toStopId', 'transportType', 'departureAt', 'arrivalAt', 'estimatedCost', 'notes'];
    const data = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        if (field === 'departureAt' || field === 'arrivalAt') {
          data[field] = req.body[field] ? new Date(req.body[field]) : null;
        } else {
          data[field] = req.body[field];
        }
      }
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update' });
    }

    if (data.fromStopId || data.toStopId) {
      const fromStopId = data.fromStopId || segment.fromStopId;
      const toStopId = data.toStopId || segment.toStopId;

      const fromStop = await prisma.tripStop.findUnique({ where: { id: fromStopId } });
      const toStop = await prisma.tripStop.findUnique({ where: { id: toStopId } });
      
      if (!fromStop || fromStop.tripId !== segment.tripId || !toStop || toStop.tripId !== segment.tripId) {
        return res.status(400).json({ error: 'Both stops must belong to the specified trip' });
      }
    }

    const updatedSegment = await prisma.travelSegment.update({
      where: { id },
      data,
    });

    return res.json({ segment: updatedSegment });
  } catch (err) {
    console.error('Update segment error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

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
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const segment = await prisma.travelSegment.findUnique({ where: { id } });
    if (!segment) {
      return res.status(404).json({ error: 'Segment not found' });
    }

    const callerRole = await getCallerRole(segment.tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole === 'VIEWER') {
      return res.status(403).json({ error: 'Only owners and editors can delete segments' });
    }

    await prisma.travelSegment.delete({ where: { id } });

    return res.status(204).send();
  } catch (err) {
    console.error('Delete segment error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
