import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { getCallerRole } from '../lib/authUtils.js';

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
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const stop = await prisma.tripStop.findUnique({ where: { id } });
    if (!stop) {
      return res.status(404).json({ error: 'Stop not found' });
    }

    const callerRole = await getCallerRole(stop.tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole === 'VIEWER') {
      return res.status(403).json({ error: 'Only owners and editors can edit stops' });
    }

    const allowed = ['cityId', 'position', 'arrivalDate', 'departureDate', 'notes'];
    const data = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        if (field === 'arrivalDate' || field === 'departureDate') {
          data[field] = new Date(req.body[field]);
        } else {
          data[field] = req.body[field];
        }
      }
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update' });
    }

    if (data.position !== undefined && data.position !== stop.position) {
      const existing = await prisma.tripStop.findUnique({
        where: { tripId_position: { tripId: stop.tripId, position: data.position } },
      });
      if (existing) {
        return res.status(409).json({ error: 'Position already taken on this trip' });
      }
    }

    const updatedStop = await prisma.tripStop.update({
      where: { id },
      data,
      include: { city: true },
    });

    return res.json({ stop: updatedStop });
  } catch (err) {
    console.error('Update stop error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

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
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const stop = await prisma.tripStop.findUnique({ where: { id } });
    if (!stop) {
      return res.status(404).json({ error: 'Stop not found' });
    }

    const callerRole = await getCallerRole(stop.tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole === 'VIEWER') {
      return res.status(403).json({ error: 'Only owners and editors can delete stops' });
    }

    await prisma.$transaction([
      prisma.travelSegment.deleteMany({
        where: { OR: [{ fromStopId: id }, { toStopId: id }] },
      }),
      prisma.tripStop.delete({ where: { id } }),
    ]);

    return res.status(204).send();
  } catch (err) {
    console.error('Delete stop error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
