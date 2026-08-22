import { Router } from 'express';
import prisma from '../lib/prisma.js';
import authMiddleware, { optionalAuthMiddleware } from '../middleware/authMiddleware.js';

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
router.post('/posts', authMiddleware, async (req, res) => {
  try {
    const { tripId, type, title, content, imageUrl, isPublic } = req.body;

    if (!type) {
      return res.status(400).json({ error: 'type is required' });
    }

    const post = await prisma.communityPost.create({
      data: {
        authorId: req.userId,
        tripId,
        type,
        title,
        content,
        imageUrl,
        isPublic: isPublic !== undefined ? isPublic : true,
      }
    });

    return res.status(201).json({ post });
  } catch (err) {
    console.error('Create post error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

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
router.get('/posts', optionalAuthMiddleware, async (req, res) => {
  try {
    const posts = await prisma.communityPost.findMany({
      where: { isPublic: true },
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { firstName: true, lastName: true, photoUrl: true }
        },
        trip: {
          select: { id: true, name: true, coverPhoto: true }
        },
        reactions: true
      }
    });

    const enrichedPosts = posts.map(post => {
      let likeCount = 0;
      let saveCount = 0;
      let userLiked = false;
      let userSaved = false;

      post.reactions.forEach(reaction => {
        if (reaction.type === 'LIKE') likeCount++;
        if (reaction.type === 'SAVE') saveCount++;
        
        if (req.userId && reaction.userId === req.userId) {
          if (reaction.type === 'LIKE') userLiked = true;
          if (reaction.type === 'SAVE') userSaved = true;
        }
      });

      const { reactions, ...postData } = post;
      
      return {
        ...postData,
        reactionCounts: { LIKE: likeCount, SAVE: saveCount },
        ...(req.userId ? { userReacted: { LIKE: userLiked, SAVE: userSaved } } : {})
      };
    });

    return res.json({ posts: enrichedPosts });
  } catch (err) {
    console.error('List posts error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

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
router.get('/posts/:id', optionalAuthMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const post = await prisma.communityPost.findUnique({
      where: { id },
      include: {
        author: {
          select: { firstName: true, lastName: true, photoUrl: true }
        },
        trip: {
          select: { id: true, name: true, coverPhoto: true }
        },
        reactions: true
      }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (!post.isPublic && post.authorId !== req.userId) {
      return res.status(404).json({ error: 'Post not found' });
    }

    let likeCount = 0;
    let saveCount = 0;
    let userLiked = false;
    let userSaved = false;

    post.reactions.forEach(reaction => {
      if (reaction.type === 'LIKE') likeCount++;
      if (reaction.type === 'SAVE') saveCount++;
      
      if (req.userId && reaction.userId === req.userId) {
        if (reaction.type === 'LIKE') userLiked = true;
        if (reaction.type === 'SAVE') userSaved = true;
      }
    });

    const { reactions, ...postData } = post;

    return res.json({
      post: {
        ...postData,
        reactionCounts: { LIKE: likeCount, SAVE: saveCount },
        ...(req.userId ? { userReacted: { LIKE: userLiked, SAVE: userSaved } } : {})
      }
    });
  } catch (err) {
    console.error('Get post error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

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
router.delete('/posts/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const post = await prisma.communityPost.findUnique({ where: { id } });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.authorId !== req.userId) {
      return res.status(403).json({ error: 'Only the author can delete this post' });
    }

    await prisma.communityPost.delete({ where: { id } });

    return res.status(204).send();
  } catch (err) {
    console.error('Delete post error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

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
router.post('/posts/:id/reactions', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body;

    if (!type) {
      return res.status(400).json({ error: 'type is required' });
    }

    const existing = await prisma.communityPostReaction.findUnique({
      where: { postId_userId_type: { postId: id, userId: req.userId, type } }
    });

    if (existing) {
      return res.json({ reaction: existing });
    }

    const reaction = await prisma.communityPostReaction.create({
      data: {
        postId: id,
        userId: req.userId,
        type
      }
    });

    return res.status(201).json({ reaction });
  } catch (err) {
    console.error('Add reaction error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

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
router.delete('/posts/:id/reactions', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.query;

    if (!type) {
      return res.status(400).json({ error: 'type query parameter is required' });
    }

    await prisma.communityPostReaction.deleteMany({
      where: {
        postId: id,
        userId: req.userId,
        type
      }
    });

    return res.status(204).send();
  } catch (err) {
    console.error('Remove reaction error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
