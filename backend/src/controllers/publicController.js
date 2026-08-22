import prisma from '../lib/prisma.js';

export const getPublicTrip = async (req, res) => {
  const { token } = req.params;
  const tripShare = await prisma.tripShare.findUnique({
    where: { token },
    include: {
      trip: {
        include: {
          owner: { select: { firstName: true, photoUrl: true } },
          stops: {
            orderBy: { position: 'asc' },
            include: {
              city: true,
              activities: {
                orderBy: [{ scheduledDate: 'asc' }, { position: 'asc' }],
                include: { activity: { select: { name: true, category: true, imageUrl: true, durationMin: true } } }
              }
            }
          }
        }
      }
    }
  });

  if (!tripShare || !tripShare.isActive) return res.status(404).json({ error: 'Trip share not found or inactive' });
  if (tripShare.expiresAt && tripShare.expiresAt < new Date()) return res.status(404).json({ error: 'Trip share link has expired' });

  await prisma.tripShare.update({
    where: { id: tripShare.id },
    data: { viewCount: { increment: 1 } }
  });

  const { id, name, description, coverPhoto, startDate, endDate, owner, stops } = tripShare.trip;
  return res.json({ trip: { id, name, description, coverPhoto, startDate, endDate, owner, stops } });
};
