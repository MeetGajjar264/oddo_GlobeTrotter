import prisma from '../lib/prisma.js';
import { getCallerRole } from '../lib/authUtils.js';

export const updateStop = async (req, res) => {
  const { id } = req.params;
  const stop = await prisma.tripStop.findUnique({ where: { id } });
  if (!stop) return res.status(404).json({ error: 'Stop not found' });
  const callerRole = await getCallerRole(stop.tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole === 'VIEWER') return res.status(403).json({ error: 'Only owners and editors can edit stops' });

  const allowed = ['cityId', 'position', 'arrivalDate', 'departureDate', 'notes'];
  const data = {};
  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      if (field === 'arrivalDate' || field === 'departureDate') data[field] = new Date(req.body[field]);
      else data[field] = req.body[field];
    }
  }
  if (Object.keys(data).length === 0) return res.status(400).json({ error: 'No valid fields provided to update' });

  if (data.position !== undefined && data.position !== stop.position) {
    const existing = await prisma.tripStop.findUnique({
      where: { tripId_position: { tripId: stop.tripId, position: data.position } },
    });
    if (existing) return res.status(409).json({ error: 'Position already taken on this trip' });
  }

  const updatedStop = await prisma.tripStop.update({
    where: { id },
    data,
    include: { city: true },
  });
  return res.json({ stop: updatedStop });
};

export const deleteStop = async (req, res) => {
  const { id } = req.params;
  const stop = await prisma.tripStop.findUnique({ where: { id } });
  if (!stop) return res.status(404).json({ error: 'Stop not found' });
  const callerRole = await getCallerRole(stop.tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole === 'VIEWER') return res.status(403).json({ error: 'Only owners and editors can delete stops' });

  await prisma.$transaction([
    prisma.travelSegment.deleteMany({ where: { OR: [{ fromStopId: id }, { toStopId: id }] } }),
    prisma.tripStop.delete({ where: { id } }),
  ]);
  return res.status(204).send();
};

export const addItineraryActivity = async (req, res) => {
  const { stopId } = req.params;
  const { activityId, scheduledDate, startTime, endTime, position, estimatedCost, notes } = req.body;
  if (!activityId) return res.status(400).json({ error: 'activityId is required' });
  
  const stop = await prisma.tripStop.findUnique({ where: { id: stopId } });
  if (!stop) return res.status(404).json({ error: 'Stop not found' });
  
  const callerRole = await getCallerRole(stop.tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole === 'VIEWER') return res.status(403).json({ error: 'Only owners and editors can add activities' });

  const itineraryActivity = await prisma.itineraryActivity.create({
    data: {
      tripId: stop.tripId,
      stopId,
      activityId,
      scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
      startTime: startTime ? new Date(startTime) : null,
      endTime: endTime ? new Date(endTime) : null,
      position: position || 0,
      estimatedCost,
      notes
    },
    include: { activity: { select: { name: true, category: true, imageUrl: true } } }
  });
  return res.status(201).json({ itineraryActivity });
};
