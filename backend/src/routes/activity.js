import { Router } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

/**
 * @swagger
 * /activities:
 *   get:
 *     summary: Get a list of activities
 *     tags: [Activities]
 *     parameters:
 *       - in: query
 *         name: cityId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by city ID
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category (e.g. SIGHTSEEING, FOOD, etc.)
 *     responses:
 *       200:
 *         description: Array of activities ordered by popularity
 */
router.get('/', async (req, res) => {
  try {
    const { cityId, category } = req.query;
    
    const where = {};
    if (cityId) {
      where.cityId = cityId;
    }
    if (category) {
      where.category = category;
    }

    const activities = await prisma.activity.findMany({
      where,
      orderBy: { popularity: 'desc' },
    });

    return res.json({ activities });
  } catch (err) {
    console.error('List activities error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /activities/{id}:
 *   get:
 *     summary: Get a single activity by ID
 *     tags: [Activities]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: An activity object with nested city info
 *       404:
 *         description: Activity not found
 */
router.get('/:id', async (req, res) => {
  try {
    const activity = await prisma.activity.findUnique({
      where: { id: req.params.id },
      include: {
        city: true,
      },
    });

    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    return res.json({ activity });
  } catch (err) {
    console.error('Get activity error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /activities:
 *   post:
 *     summary: Create a new activity (for seeding data)
 *     tags: [Activities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [cityId, name, category]
 *             properties:
 *               cityId:
 *                 type: string
 *                 format: uuid
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               durationMin:
 *                 type: integer
 *               estimatedCost:
 *                 type: number
 *               currency:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created activity
 *       400:
 *         description: Missing required fields
 */
router.post('/', async (req, res) => {
  try {
    const { cityId, name, description, category, durationMin, estimatedCost, currency, imageUrl } = req.body;

    if (!cityId || !name || !category) {
      return res.status(400).json({ error: 'cityId, name, and category are required' });
    }

    const activity = await prisma.activity.create({
      data: {
        cityId,
        name,
        description,
        category,
        durationMin,
        estimatedCost,
        currency,
        imageUrl,
      },
    });

    return res.status(201).json({ activity });
  } catch (err) {
    console.error('Create activity error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
