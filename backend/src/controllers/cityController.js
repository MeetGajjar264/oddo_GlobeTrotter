import prisma from '../lib/prisma.js';

export const listCities = async (req, res) => {
  const { search, country, region } = req.query;
  const where = {};
  if (search) where.name = { contains: search, mode: 'insensitive' };
  if (country) where.country = country;
  if (region) where.region = region;

  const cities = await prisma.city.findMany({
    where,
    orderBy: { popularity: 'desc' },
    take: 50,
  });
  return res.json({ cities });
};

export const getCity = async (req, res) => {
  const city = await prisma.city.findUnique({ where: { id: req.params.id } });
  if (!city) return res.status(404).json({ error: 'City not found' });
  return res.json({ city });
};

export const createCity = async (req, res) => {
  const { name, country, countryCode, region, latitude, longitude, timezone, description, imageUrl, costIndex } = req.body;
  const city = await prisma.city.create({
    data: { name, country, countryCode, region, latitude, longitude, timezone, description, imageUrl, costIndex },
  });
  return res.status(201).json({ city });
};

export const saveCity = async (req, res) => {
  const { cityId } = req.params;
  const existing = await prisma.savedCity.findUnique({
    where: { userId_cityId: { userId: req.userId, cityId } },
  });
  if (existing) return res.status(409).json({ error: 'City already saved' });

  const savedCity = await prisma.savedCity.create({ data: { userId: req.userId, cityId } });
  return res.status(201).json({ savedCity });
};

export const unsaveCity = async (req, res) => {
  const { cityId } = req.params;
  await prisma.savedCity.deleteMany({ where: { userId: req.userId, cityId } });
  return res.status(204).send();
};
