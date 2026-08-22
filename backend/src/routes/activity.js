import { Router } from 'express';
import validate from '../middleware/validate.js';
import { listActivities, getActivity, createActivity } from '../controllers/activityController.js';
import { listActivitiesSchema, createActivitySchema } from '../validators/activity.validator.js';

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
router.get('/', validate(listActivitiesSchema), listActivities);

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
router.get('/:id', getActivity);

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
router.post('/', validate(createActivitySchema), createActivity);

export default router;
