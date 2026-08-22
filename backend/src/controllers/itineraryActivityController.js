import prisma from '../lib/prisma.js';
import { getCallerRole } from '../lib/authUtils.js';

export const updateItineraryActivity = async (req, res) => {
  const { id } = req.params;
  const itAct = await prisma.itineraryActivity.findUnique({ where: { id } });
  if (!itAct) return res.status(404).json({ error: 'Itinerary activity not found' });
  const callerRole = await getCallerRole(itAct.tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole === 'VIEWER') return res.status(403).json({ error: 'Only owners and editors can edit activities' });

  const allowed = ['scheduledDate', 'startTime', 'endTime', 'position', 'estimatedCost', 'notes'];
  const data = {};
  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      if (field === 'scheduledDate' || field === 'startTime' || field === 'endTime') {
        data[field] = req.body[field] ? new Date(req.body[field]) : null;
      } else {
        data[field] = req.body[field];
      }
    }
  }
  if (Object.keys(data).length === 0) return res.status(400).json({ error: 'No valid fields provided to update' });

  const updated = await prisma.itineraryActivity.update({ where: { id }, data });
  return res.json({ itineraryActivity: updated });
};

export const deleteItineraryActivity = async (req, res) => {
  const { id } = req.params;
  const itAct = await prisma.itineraryActivity.findUnique({ where: { id } });
  if (!itAct) return res.status(404).json({ error: 'Itinerary activity not found' });
  const callerRole = await getCallerRole(itAct.tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole === 'VIEWER') return res.status(403).json({ error: 'Only owners and editors can delete activities' });

  await prisma.itineraryActivity.delete({ where: { id } });
  return res.status(204).send();
};
