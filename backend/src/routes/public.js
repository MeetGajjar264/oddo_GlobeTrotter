import { Router } from 'express';
import prisma from '../lib/prisma.js';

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
router.get('/trips/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const tripShare = await prisma.tripShare.findUnique({
      where: { token },
      include: {
        trip: {
          include: {
            owner: {
              select: { firstName: true, photoUrl: true }
            },
            stops: {
              orderBy: { position: 'asc' },
              include: {
                city: true,
                activities: {
                  orderBy: [
                    { scheduledDate: 'asc' },
                    { position: 'asc' }
                  ],
                  include: {
                    activity: {
                      select: { name: true, category: true, imageUrl: true, durationMin: true }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!tripShare || !tripShare.isActive) {
      return res.status(404).json({ error: 'Trip share not found or inactive' });
    }

    if (tripShare.expiresAt && tripShare.expiresAt < new Date()) {
      return res.status(404).json({ error: 'Trip share link has expired' });
    }

    // Increment viewCount
    await prisma.tripShare.update({
      where: { id: tripShare.id },
      data: { viewCount: { increment: 1 } }
    });

    const { id, name, description, coverPhoto, startDate, endDate, owner, stops } = tripShare.trip;

    return res.json({
      trip: {
        id,
        name,
        description,
        coverPhoto,
        startDate,
        endDate,
        owner,
        stops
      }
    });
  } catch (err) {
    console.error('Get public trip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
