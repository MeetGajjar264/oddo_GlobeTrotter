import { Router } from 'express';
import validate from '../middleware/validate.js';
import { listCities, getCity, createCity, saveCity, unsaveCity } from '../controllers/cityController.js';
import { listCitiesSchema, createCitySchema } from '../validators/city.validator.js';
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
router.get('/', validate(listCitiesSchema), listCities);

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
router.get('/:id', getCity);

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
router.post('/', validate(createCitySchema), createCity);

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
router.post('/:cityId/save', authMiddleware, saveCity);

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
router.delete('/:cityId/save', authMiddleware, unsaveCity);

export default router;
