import { Router } from 'express';
import prisma from '../lib/prisma.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = Router();

/**
 * @swagger
 * /cities:
 *   get:
 *     summary: Get a list of cities
 *     tags: [Cities]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by city name (case-insensitive)
 *       - in: query
 *         name: country
 *         schema:
 *           type: string
 *         description: Filter by country
 *       - in: query
 *         name: region
 *         schema:
 *           type: string
 *         description: Filter by region
 *     responses:
 *       200:
 *         description: Array of cities ordered by popularity (limit 50)
 */
router.get('/', async (req, res) => {
  try {
    const { search, country, region } = req.query;
    
    const where = {};
    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }
    if (country) {
      where.country = country;
    }
    if (region) {
      where.region = region;
    }

    const cities = await prisma.city.findMany({
      where,
      orderBy: { popularity: 'desc' },
      take: 50,
    });

    return res.json({ cities });
  } catch (err) {
    console.error('List cities error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /cities/{id}:
 *   get:
 *     summary: Get a single city by ID
 *     tags: [Cities]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: A city object
 *       404:
 *         description: City not found
 */
router.get('/:id', async (req, res) => {
  try {
    const city = await prisma.city.findUnique({
      where: { id: req.params.id },
    });

    if (!city) {
      return res.status(404).json({ error: 'City not found' });
    }

    return res.json({ city });
  } catch (err) {
    console.error('Get city error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /cities:
 *   post:
 *     summary: Create a new city (for seeding data)
 *     tags: [Cities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, country]
 *             properties:
 *               name:
 *                 type: string
 *               country:
 *                 type: string
 *               countryCode:
 *                 type: string
 *               region:
 *                 type: string
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *               timezone:
 *                 type: string
 *               description:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *               costIndex:
 *                 type: number
 *     responses:
 *       201:
 *         description: Created city
 *       400:
 *         description: Missing required fields
 */
router.post('/', async (req, res) => {
  try {
    const { name, country, countryCode, region, latitude, longitude, timezone, description, imageUrl, costIndex } = req.body;

    if (!name || !country) {
      return res.status(400).json({ error: 'name and country are required' });
    }

    const city = await prisma.city.create({
      data: {
        name,
        country,
        countryCode,
        region,
        latitude,
        longitude,
        timezone,
        description,
        imageUrl,
        costIndex,
      },
    });

    return res.status(201).json({ city });
  } catch (err) {
    console.error('Create city error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /cities/{cityId}/save:
 *   post:
 *     summary: Save a city to the user's saved list
 *     tags: [SavedCities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       201:
 *         description: City saved successfully
 *       401:
 *         description: Not authenticated
 *       409:
 *         description: City already saved
 */
router.post('/:cityId/save', authMiddleware, async (req, res) => {
  try {
    const { cityId } = req.params;

    const existing = await prisma.savedCity.findUnique({
      where: { userId_cityId: { userId: req.userId, cityId } },
    });

    if (existing) {
      return res.status(409).json({ error: 'City already saved' });
    }

    const savedCity = await prisma.savedCity.create({
      data: {
        userId: req.userId,
        cityId,
      },
    });

    return res.status(201).json({ savedCity });
  } catch (err) {
    console.error('Save city error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /cities/{cityId}/save:
 *   delete:
 *     summary: Remove a city from the user's saved list
 *     tags: [SavedCities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: City unsaved successfully
 *       401:
 *         description: Not authenticated
 */
router.delete('/:cityId/save', authMiddleware, async (req, res) => {
  try {
    const { cityId } = req.params;

    await prisma.savedCity.deleteMany({
      where: {
        userId: req.userId,
        cityId,
      },
    });

    return res.status(204).send();
  } catch (err) {
    console.error('Unsave city error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
