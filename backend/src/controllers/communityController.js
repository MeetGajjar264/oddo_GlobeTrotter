import prisma from '../lib/prisma.js';

export const createPost = async (req, res) => {
  const { tripId, type, title, content, imageUrl, isPublic } = req.body;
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
};

export const listPosts = async (req, res) => {
  const posts = await prisma.communityPost.findMany({
    where: { isPublic: true },
    orderBy: { createdAt: 'desc' },
    include: {
      author: { select: { firstName: true, lastName: true, photoUrl: true } },
      trip: { select: { id: true, name: true, coverPhoto: true } },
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
};

export const getPost = async (req, res) => {
  const { id } = req.params;
  const post = await prisma.communityPost.findUnique({
    where: { id },
    include: {
      author: { select: { firstName: true, lastName: true, photoUrl: true } },
      trip: { select: { id: true, name: true, coverPhoto: true } },
      reactions: true
    }
  });
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (!post.isPublic && post.authorId !== req.userId) return res.status(404).json({ error: 'Post not found' });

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
};

export const deletePost = async (req, res) => {
  const { id } = req.params;
  const post = await prisma.communityPost.findUnique({ where: { id } });
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.authorId !== req.userId) return res.status(403).json({ error: 'Only the author can delete this post' });

  await prisma.communityPost.delete({ where: { id } });
  return res.status(204).send();
};

export const addReaction = async (req, res) => {
  const { id } = req.params;
  const { type } = req.body;
  const existing = await prisma.communityPostReaction.findUnique({
    where: { postId_userId_type: { postId: id, userId: req.userId, type } }
  });
  if (existing) return res.json({ reaction: existing });

  const reaction = await prisma.communityPostReaction.create({
    data: { postId: id, userId: req.userId, type }
  });
  return res.status(201).json({ reaction });
};

export const deleteReaction = async (req, res) => {
  const { id } = req.params;
  const { type } = req.query;
  if (!type) return res.status(400).json({ error: 'type query parameter is required' });

  await prisma.communityPostReaction.deleteMany({
    where: { postId: id, userId: req.userId, type }
  });
  return res.status(204).send();
};
