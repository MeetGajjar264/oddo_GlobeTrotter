import crypto from 'crypto';
import prisma from '../lib/prisma.js';
import { getCallerRole } from '../lib/authUtils.js';

export const createTrip = async (req, res) => {
  const { name, description, coverPhoto, startDate, endDate, budget, currency } = req.body;
  const result = await prisma.$transaction(async (tx) => {
    const trip = await tx.trip.create({
      data: {
        name,
        description: description || null,
        coverPhoto: coverPhoto || null,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        budget: budget != null ? budget : null,
        currency: currency || 'USD',
        ownerId: req.userId,
      },
    });
    await tx.tripMember.create({
      data: { tripId: trip.id, userId: req.userId, role: 'OWNER' },
    });
    return trip;
  });
  return res.status(201).json({ trip: result, role: 'OWNER' });
};

export const listTrips = async (req, res) => {
  const memberships = await prisma.tripMember.findMany({
    where: { userId: req.userId },
    include: {
      trip: {
        include: {
          owner: { select: { id: true, firstName: true, lastName: true, photoUrl: true } },
          _count: { select: { stops: true, members: true } },
        },
      },
    },
    orderBy: { trip: { startDate: 'desc' } },
  });
  const trips = memberships.map((m) => ({ ...m.trip, role: m.role }));
  return res.json({ trips });
};

export const getTrip = async (req, res) => {
  const role = await getCallerRole(req.params.id, req.userId);
  if (!role) return res.status(404).json({ error: 'Trip not found' });
  const trip = await prisma.trip.findUnique({
    where: { id: req.params.id },
    include: {
      stops: {
        orderBy: { position: 'asc' },
        include: {
          city: true,
          activities: { include: { activity: true }, orderBy: { position: 'asc' } },
        },
      },
      members: {
        include: { user: { select: { id: true, firstName: true, lastName: true, email: true, photoUrl: true } } },
      },
      travelSegments: { orderBy: { departureAt: 'asc' } },
      expenses: true,
    },
  });
  return res.json({ trip, role });
};

export const updateTrip = async (req, res) => {
  const role = await getCallerRole(req.params.id, req.userId);
  if (!role) return res.status(404).json({ error: 'Trip not found' });
  if (role === 'VIEWER') return res.status(403).json({ error: 'You do not have permission to edit this trip' });

  const allowed = ['name', 'description', 'coverPhoto', 'startDate', 'endDate', 'budget', 'currency', 'status', 'visibility'];
  const data = {};
  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      if (field === 'startDate' || field === 'endDate') data[field] = new Date(req.body[field]);
      else data[field] = req.body[field];
    }
  }
  if (Object.keys(data).length === 0) return res.status(400).json({ error: 'No valid fields provided to update' });
  const trip = await prisma.trip.update({ where: { id: req.params.id }, data });
  return res.json({ trip, role });
};

export const deleteTrip = async (req, res) => {
  const role = await getCallerRole(req.params.id, req.userId);
  if (!role) return res.status(404).json({ error: 'Trip not found' });
  if (role !== 'OWNER') return res.status(403).json({ error: 'Only the owner can delete this trip' });
  await prisma.trip.delete({ where: { id: req.params.id } });
  return res.status(204).send();
};

export const addMember = async (req, res) => {
  const { tripId } = req.params;
  const { email, role } = req.body;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole !== 'OWNER') return res.status(403).json({ error: 'Only the owner can add members' });

  const userToAdd = await prisma.user.findUnique({ where: { email } });
  if (!userToAdd) return res.status(404).json({ error: 'User with that email not found' });

  const existing = await prisma.tripMember.findUnique({ where: { tripId_userId: { tripId, userId: userToAdd.id } } });
  if (existing) return res.status(409).json({ error: 'User is already a member of this trip' });

  const member = await prisma.tripMember.create({
    data: { tripId, userId: userToAdd.id, role },
    include: { user: { select: { id: true, firstName: true, lastName: true, email: true, photoUrl: true } } },
  });
  return res.status(201).json({ member });
};

export const listMembers = async (req, res) => {
  const { tripId } = req.params;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  const members = await prisma.tripMember.findMany({
    where: { tripId },
    include: { user: { select: { id: true, firstName: true, lastName: true, email: true, photoUrl: true } } },
  });
  return res.json({ members });
};

export const updateMemberRole = async (req, res) => {
  const { tripId, userId } = req.params;
  const { role } = req.body;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole !== 'OWNER') return res.status(403).json({ error: 'Only the owner can change member roles' });

  const member = await prisma.tripMember.findUnique({ where: { tripId_userId: { tripId, userId } } });
  if (!member) return res.status(404).json({ error: 'Member not found' });

  const updated = await prisma.tripMember.update({
    where: { tripId_userId: { tripId, userId } },
    data: { role },
    include: { user: { select: { id: true, firstName: true, lastName: true, email: true, photoUrl: true } } },
  });
  return res.json({ member: updated });
};

export const removeMember = async (req, res) => {
  const { tripId, userId } = req.params;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });

  const isSelf = req.userId === userId;
  if (!isSelf && callerRole !== 'OWNER') return res.status(403).json({ error: 'Only the owner can remove other members' });

  const memberToRemove = await prisma.tripMember.findUnique({ where: { tripId_userId: { tripId, userId } } });
  if (!memberToRemove) return res.status(404).json({ error: 'Member not found' });

  if (memberToRemove.role === 'OWNER') {
    const ownerCount = await prisma.tripMember.count({ where: { tripId, role: 'OWNER' } });
    if (ownerCount <= 1) return res.status(400).json({ error: 'Cannot remove the only owner. Transfer ownership first.' });
  }

  await prisma.tripMember.delete({ where: { tripId_userId: { tripId, userId } } });
  return res.status(204).send();
};

export const addStop = async (req, res) => {
  const { tripId } = req.params;
  const { cityId, position, arrivalDate, departureDate, notes } = req.body;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole === 'VIEWER') return res.status(403).json({ error: 'Only owners and editors can add stops' });

  const existing = await prisma.tripStop.findUnique({ where: { tripId_position: { tripId, position } } });
  if (existing) return res.status(409).json({ error: 'Position already taken on this trip' });

  const stop = await prisma.tripStop.create({
    data: { tripId, cityId, position, arrivalDate: new Date(arrivalDate), departureDate: new Date(departureDate), notes },
    include: { city: true },
  });
  return res.status(201).json({ stop });
};

export const listStops = async (req, res) => {
  const { tripId } = req.params;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  const stops = await prisma.tripStop.findMany({ where: { tripId }, orderBy: { position: 'asc' }, include: { city: true } });
  return res.json({ stops });
};

export const addSegment = async (req, res) => {
  const { tripId } = req.params;
  const { fromStopId, toStopId, transportType, departureAt, arrivalAt, estimatedCost, notes } = req.body;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole === 'VIEWER') return res.status(403).json({ error: 'Only owners and editors can add segments' });

  const fromStop = await prisma.tripStop.findUnique({ where: { id: fromStopId } });
  const toStop = await prisma.tripStop.findUnique({ where: { id: toStopId } });
  if (!fromStop || fromStop.tripId !== tripId || !toStop || toStop.tripId !== tripId) {
    return res.status(400).json({ error: 'Both stops must belong to the specified trip' });
  }

  const segment = await prisma.travelSegment.create({
    data: { tripId, fromStopId, toStopId, transportType, departureAt: departureAt ? new Date(departureAt) : null, arrivalAt: arrivalAt ? new Date(arrivalAt) : null, estimatedCost, notes },
  });
  return res.status(201).json({ segment });
};

export const listSegments = async (req, res) => {
  const { tripId } = req.params;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  const segments = await prisma.travelSegment.findMany({
    where: { tripId },
    orderBy: { departureAt: 'asc' },
    include: { fromStop: { include: { city: true } }, toStop: { include: { city: true } } },
  });
  return res.json({ segments });
};

export const getItinerary = async (req, res) => {
  const { tripId } = req.params;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: {
      stops: {
        orderBy: { position: 'asc' },
        include: {
          city: true,
          activities: { orderBy: [{ scheduledDate: 'asc' }, { position: 'asc' }], include: { activity: { select: { name: true, category: true, imageUrl: true, durationMin: true } } } },
        },
      },
    },
  });
  return res.json({ trip });
};

export const addExpense = async (req, res) => {
  const { tripId } = req.params;
  const { itineraryActivityId, category, status, title, amount, currency, expenseDate, notes } = req.body;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole === 'VIEWER') return res.status(403).json({ error: 'Only owners and editors can add expenses' });

  const expense = await prisma.expense.create({
    data: { tripId, itineraryActivityId, category, status: status || 'ESTIMATED', title, amount, currency: currency || 'USD', expenseDate: expenseDate ? new Date(expenseDate) : null, notes },
  });
  return res.status(201).json({ expense });
};

export const listExpenses = async (req, res) => {
  const { tripId } = req.params;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  const expenses = await prisma.expense.findMany({
    where: { tripId },
    orderBy: { createdAt: 'desc' },
    include: { itineraryActivity: { select: { id: true, activity: { select: { name: true } } } } },
  });
  return res.json({ expenses });
};

export const getBudget = async (req, res) => {
  const { tripId } = req.params;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });

  const trip = await prisma.trip.findUnique({ where: { id: tripId }, select: { budget: true } });
  const expenses = await prisma.expense.findMany({
    where: { tripId },
    include: { itineraryActivity: { include: { stop: { include: { city: true } } } } },
  });

  let total = 0;
  const byCategoryMap = {};
  const byStopMap = {};

  for (const exp of expenses) {
    total += exp.amount;
    if (!byCategoryMap[exp.category]) byCategoryMap[exp.category] = 0;
    byCategoryMap[exp.category] += exp.amount;
    if (exp.itineraryActivity?.stop) {
      const stop = exp.itineraryActivity.stop;
      const stopKey = stop.id;
      if (!byStopMap[stopKey]) byStopMap[stopKey] = { stopId: stop.id, city: stop.city.name, total: 0 };
      byStopMap[stopKey].total += exp.amount;
    }
  }

  const byCategory = Object.keys(byCategoryMap).map(cat => ({ category: cat, total: byCategoryMap[cat] }));
  const byStop = Object.values(byStopMap);
  const overBudget = trip.budget !== null ? (total > trip.budget) : false;

  return res.json({ tripBudget: trip.budget, total, byCategory, byStop, overBudget });
};

export const generateShare = async (req, res) => {
  const { tripId } = req.params;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole !== 'OWNER') return res.status(403).json({ error: 'Only the owner can share this trip' });

  const existingShare = await prisma.tripShare.findUnique({ where: { tripId } });
  let tripShare;
  await prisma.$transaction(async (tx) => {
    await tx.trip.update({ where: { id: tripId }, data: { visibility: 'PUBLIC' } });
    if (existingShare) {
      tripShare = await tx.tripShare.update({ where: { tripId }, data: { isActive: true } });
    } else {
      const token = crypto.randomBytes(16).toString('hex');
      tripShare = await tx.tripShare.create({ data: { tripId, token, isActive: true } });
    }
  });
  return res.status(201).json(tripShare);
};

export const getShare = async (req, res) => {
  const { tripId } = req.params;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });

  const tripShare = await prisma.tripShare.findUnique({ where: { tripId } });
  if (!tripShare) return res.status(404).json({ error: 'No share found for this trip' });
  return res.json(tripShare);
};

export const revokeShare = async (req, res) => {
  const { tripId } = req.params;
  const callerRole = await getCallerRole(tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole !== 'OWNER') return res.status(403).json({ error: 'Only the owner can revoke sharing' });

  await prisma.$transaction(async (tx) => {
    await tx.trip.update({ where: { id: tripId }, data: { visibility: 'PRIVATE' } });
    await tx.tripShare.update({ where: { tripId }, data: { isActive: false } });
  });
  return res.status(204).send();
};
