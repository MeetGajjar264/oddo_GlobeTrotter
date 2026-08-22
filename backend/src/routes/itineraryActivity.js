import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { getCallerRole } from '../lib/authUtils.js';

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
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const itAct = await prisma.itineraryActivity.findUnique({ where: { id } });
    if (!itAct) {
      return res.status(404).json({ error: 'Itinerary activity not found' });
    }

    const callerRole = await getCallerRole(itAct.tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole === 'VIEWER') {
      return res.status(403).json({ error: 'Only owners and editors can edit activities' });
    }

    const allowed = ['scheduledDate', 'startTime', 'endTime', 'position', 'estimatedCost', 'notes'];
    const data = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        if (field === 'scheduledDate' || field === 'startTime' || field === 'endTime') {
          data[field] = req.body[field] ? new Date(req.body[field]) : null;
        } else {
          data[field] = req.body[field];
        }
      }
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update' });
    }

    const updated = await prisma.itineraryActivity.update({
      where: { id },
      data,
    });

    return res.json({ itineraryActivity: updated });
  } catch (err) {
    console.error('Update itinerary activity error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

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
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const itAct = await prisma.itineraryActivity.findUnique({ where: { id } });
    if (!itAct) {
      return res.status(404).json({ error: 'Itinerary activity not found' });
    }

    const callerRole = await getCallerRole(itAct.tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole === 'VIEWER') {
      return res.status(403).json({ error: 'Only owners and editors can delete activities' });
    }

    // Expense relation has onDelete: SetNull so we can just delete the itinerary activity,
    // and those expenses will become trip-level.
    await prisma.itineraryActivity.delete({ where: { id } });

    return res.status(204).send();
  } catch (err) {
    console.error('Delete itinerary activity error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
