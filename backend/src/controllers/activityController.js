import prisma from '../lib/prisma.js';

export const listActivities = async (req, res) => {
  const { cityId, category } = req.query;
  const where = {};
  if (cityId) where.cityId = cityId;
  if (category) where.category = category;

  const activities = await prisma.activity.findMany({
    where,
    orderBy: { popularity: 'desc' },
  });
  return res.json({ activities });
};

export const getActivity = async (req, res) => {
  const activity = await prisma.activity.findUnique({
    where: { id: req.params.id },
    include: { city: true },
  });
  if (!activity) return res.status(404).json({ error: 'Activity not found' });
  return res.json({ activity });
};

export const createActivity = async (req, res) => {
  const { cityId, name, description, category, durationMin, estimatedCost, currency, imageUrl } = req.body;
  const activity = await prisma.activity.create({
    data: { cityId, name, description, category, durationMin, estimatedCost, currency, imageUrl },
  });
  return res.status(201).json({ activity });
};
