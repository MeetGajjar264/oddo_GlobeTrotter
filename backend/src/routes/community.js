import { Router } from 'express';
import authMiddleware, { optionalAuthMiddleware } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import { createPost, listPosts, getPost, deletePost, addReaction, deleteReaction } from '../controllers/communityController.js';
import { createPostSchema, addReactionSchema, deleteReactionSchema } from '../validators/community.validator.js';

const router = Router();

/**
 * @swagger
 * /community/posts:
 *   post:
 *     summary: Create a community post
 *     tags: [Community]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [type]
 *             properties:
 *               tripId:
 *                 type: string
 *                 format: uuid
 *               type:
 *                 type: string
 *                 enum: [TRIP_SHARE, QUESTION, TIP]
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *               isPublic:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Post created
 *       400:
 *         description: Missing fields
 *       401:
 *         description: Not authenticated
 */
router.post('/posts', authMiddleware, validate(createPostSchema), createPost);

/**
 * @swagger
 * /community/posts:
 *   get:
 *     summary: List public community posts
 *     tags: [Community]
 *     responses:
 *       200:
 *         description: Array of posts with reactions
 */
router.get('/posts', optionalAuthMiddleware, listPosts);

/**
 * @swagger
 * /community/posts/{id}:
 *   get:
 *     summary: Get a single community post
 *     tags: [Community]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Post details
 *       404:
 *         description: Post not found
 */
router.get('/posts/:id', optionalAuthMiddleware, getPost);

/**
 * @swagger
 * /community/posts/{id}:
 *   delete:
 *     summary: Delete a community post (Author only)
 *     tags: [Community]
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
 *         description: Post deleted
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not the author
 *       404:
 *         description: Post not found
 */
router.delete('/posts/:id', authMiddleware, deletePost);

/**
 * @swagger
 * /community/posts/{id}/reactions:
 *   post:
 *     summary: Add a reaction to a post
 *     tags: [Community]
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
 *             required: [type]
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [LIKE, SAVE]
 *     responses:
 *       200:
 *         description: Reaction already existed
 *       201:
 *         description: Reaction added
 *       401:
 *         description: Not authenticated
 */
router.post('/posts/:id/reactions', authMiddleware, validate(addReactionSchema), addReaction);

/**
 * @swagger
 * /community/posts/{id}/reactions:
 *   delete:
 *     summary: Remove a reaction from a post
 *     tags: [Community]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [LIKE, SAVE]
 *     responses:
 *       204:
 *         description: Reaction removed
 *       401:
 *         description: Not authenticated
 */
router.delete('/posts/:id/reactions', authMiddleware, validate(deleteReactionSchema), deleteReaction);

export default router;
