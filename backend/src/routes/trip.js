import { Router } from 'express';
import crypto from 'crypto';
import prisma from '../lib/prisma.js';
import { getCallerRole } from '../lib/authUtils.js';

const router = Router();

/**
 * @swagger
 * /trips:
 *   post:
 *     summary: Create a new trip
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, startDate, endDate]
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               coverPhoto:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date-time
 *               endDate:
 *                 type: string
 *                 format: date-time
 *               budget:
 *                 type: number
 *               currency:
 *                 type: string
 *     responses:
 *       201:
 *         description: Trip created successfully
 *       400:
 *         description: Missing required fields
 *       401:
 *         description: Not authenticated
 */
router.post('/', async (req, res) => {
  try {
    const { name, description, coverPhoto, startDate, endDate, budget, currency } = req.body;

    if (!name || !startDate || !endDate) {
      return res.status(400).json({ error: 'name, startDate, and endDate are required' });
    }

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
        data: {
          tripId: trip.id,
          userId: req.userId,
          role: 'OWNER',
        },
      });

      return trip;
    });

    return res.status(201).json({ trip: result, role: 'OWNER' });
  } catch (err) {
    console.error('Create trip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips:
 *   get:
 *     summary: List all trips the caller owns or is a member of
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of trips with the caller's role
 *       401:
 *         description: Not authenticated
 */
router.get('/', async (req, res) => {
  try {
    const memberships = await prisma.tripMember.findMany({
      where: { userId: req.userId },
      include: {
        trip: {
          include: {
            owner: {
              select: { id: true, firstName: true, lastName: true, photoUrl: true },
            },
            _count: { select: { stops: true, members: true } },
          },
        },
      },
      orderBy: { trip: { startDate: 'desc' } },
    });

    const trips = memberships.map((m) => ({
      ...m.trip,
      role: m.role,
    }));

    return res.json({ trips });
  } catch (err) {
    console.error('List trips error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{id}:
 *   get:
 *     summary: Get a trip with full details (stops, members, segments)
 *     tags: [Trips]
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
 *       200:
 *         description: Trip with nested stops, members, and travel segments
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Trip not found or caller is not a member
 */
router.get('/:id', async (req, res) => {
  try {
    const role = await getCallerRole(req.params.id, req.userId);
    if (!role) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const trip = await prisma.trip.findUnique({
      where: { id: req.params.id },
      include: {
        stops: {
          orderBy: { position: 'asc' },
          include: {
            city: true,
            activities: {
              include: { activity: true },
              orderBy: { position: 'asc' },
            },
          },
        },
        members: {
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true, email: true, photoUrl: true },
            },
          },
        },
        travelSegments: {
          orderBy: { departureAt: 'asc' },
        },
        expenses: true,
      },
    });

    return res.json({ trip, role });
  } catch (err) {
    console.error('Get trip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{id}:
 *   put:
 *     summary: Update a trip (OWNER or EDITOR only)
 *     tags: [Trips]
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
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               coverPhoto:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date-time
 *               endDate:
 *                 type: string
 *                 format: date-time
 *               budget:
 *                 type: number
 *               currency:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [DRAFT, UPCOMING, ONGOING, COMPLETED]
 *               visibility:
 *                 type: string
 *                 enum: [PRIVATE, PUBLIC]
 *     responses:
 *       200:
 *         description: Updated trip
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions (VIEWER role)
 *       404:
 *         description: Trip not found or caller is not a member
 */
router.put('/:id', async (req, res) => {
  try {
    const role = await getCallerRole(req.params.id, req.userId);
    if (!role) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (role === 'VIEWER') {
      return res.status(403).json({ error: 'You do not have permission to edit this trip' });
    }

    const allowed = ['name', 'description', 'coverPhoto', 'startDate', 'endDate', 'budget', 'currency', 'status', 'visibility'];
    const data = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        if (field === 'startDate' || field === 'endDate') {
          data[field] = new Date(req.body[field]);
        } else {
          data[field] = req.body[field];
        }
      }
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update' });
    }

    const trip = await prisma.trip.update({
      where: { id: req.params.id },
      data,
    });

    return res.json({ trip, role });
  } catch (err) {
    console.error('Update trip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{id}:
 *   delete:
 *     summary: Delete a trip (OWNER only)
 *     tags: [Trips]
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
 *         description: Trip deleted
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Only the owner can delete a trip
 *       404:
 *         description: Trip not found or caller is not a member
 */
router.delete('/:id', async (req, res) => {
  try {
    const role = await getCallerRole(req.params.id, req.userId);
    if (!role) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (role !== 'OWNER') {
      return res.status(403).json({ error: 'Only the owner can delete this trip' });
    }

    await prisma.trip.delete({ where: { id: req.params.id } });

    return res.status(204).send();
  } catch (err) {
    console.error('Delete trip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ══════════════════════════════════════════════
// TRIP MEMBERS
// ══════════════════════════════════════════════

/**
 * @swagger
 * /trips/{tripId}/members:
 *   post:
 *     summary: Add a member to a trip by email (OWNER only)
 *     tags: [TripMembers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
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
 *             required: [email, role]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               role:
 *                 type: string
 *                 enum: [EDITOR, VIEWER]
 *     responses:
 *       201:
 *         description: Member added
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Only the owner can add members
 *       404:
 *         description: Trip or user not found
 *       409:
 *         description: User is already a member
 */
router.post('/:tripId/members', async (req, res) => {
  try {
    const { tripId } = req.params;
    const { email, role } = req.body;

    if (!email || !role) {
      return res.status(400).json({ error: 'email and role are required' });
    }

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole !== 'OWNER') {
      return res.status(403).json({ error: 'Only the owner can add members' });
    }

    const userToAdd = await prisma.user.findUnique({ where: { email } });
    if (!userToAdd) {
      return res.status(404).json({ error: 'User with that email not found' });
    }

    const existing = await prisma.tripMember.findUnique({
      where: { tripId_userId: { tripId, userId: userToAdd.id } },
    });
    if (existing) {
      return res.status(409).json({ error: 'User is already a member of this trip' });
    }

    const member = await prisma.tripMember.create({
      data: {
        tripId,
        userId: userToAdd.id,
        role,
      },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true, photoUrl: true },
        },
      },
    });

    return res.status(201).json({ member });
  } catch (err) {
    console.error('Add member error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{tripId}/members:
 *   get:
 *     summary: List all members of a trip
 *     tags: [TripMembers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Array of trip members with user info
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Trip not found or caller is not a member
 */
router.get('/:tripId/members', async (req, res) => {
  try {
    const { tripId } = req.params;

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const members = await prisma.tripMember.findMany({
      where: { tripId },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true, photoUrl: true },
        },
      },
    });

    return res.json({ members });
  } catch (err) {
    console.error('List members error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{tripId}/members/{userId}:
 *   put:
 *     summary: Update a member's role (OWNER only)
 *     tags: [TripMembers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: userId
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
 *             required: [role]
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [OWNER, EDITOR, VIEWER]
 *     responses:
 *       200:
 *         description: Member role updated
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Only the owner can change roles
 *       404:
 *         description: Trip or member not found
 */
router.put('/:tripId/members/:userId', async (req, res) => {
  try {
    const { tripId, userId } = req.params;
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({ error: 'role is required' });
    }

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole !== 'OWNER') {
      return res.status(403).json({ error: 'Only the owner can change member roles' });
    }

    const member = await prisma.tripMember.findUnique({
      where: { tripId_userId: { tripId, userId } },
    });
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    const updated = await prisma.tripMember.update({
      where: { tripId_userId: { tripId, userId } },
      data: { role },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true, photoUrl: true },
        },
      },
    });

    return res.json({ member: updated });
  } catch (err) {
    console.error('Update member role error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{tripId}/members/{userId}:
 *   delete:
 *     summary: Remove a member from a trip (OWNER can remove anyone; members can remove themselves)
 *     tags: [TripMembers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Member removed
 *       400:
 *         description: Cannot remove the only owner
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not allowed to remove this member
 *       404:
 *         description: Trip or member not found
 */
router.delete('/:tripId/members/:userId', async (req, res) => {
  try {
    const { tripId, userId } = req.params;

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    // Only OWNER can remove others; any member can remove themselves
    const isSelf = req.userId === userId;
    if (!isSelf && callerRole !== 'OWNER') {
      return res.status(403).json({ error: 'Only the owner can remove other members' });
    }

    const memberToRemove = await prisma.tripMember.findUnique({
      where: { tripId_userId: { tripId, userId } },
    });
    if (!memberToRemove) {
      return res.status(404).json({ error: 'Member not found' });
    }

    // Prevent the only OWNER from leaving
    if (memberToRemove.role === 'OWNER') {
      const ownerCount = await prisma.tripMember.count({
        where: { tripId, role: 'OWNER' },
      });
      if (ownerCount <= 1) {
        return res.status(400).json({
          error: 'Cannot remove the only owner. Transfer ownership first.',
        });
      }
    }

    await prisma.tripMember.delete({
      where: { tripId_userId: { tripId, userId } },
    });

    return res.status(204).send();
  } catch (err) {
    console.error('Remove member error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ══════════════════════════════════════════════
// TRIP STOPS
// ══════════════════════════════════════════════

/**
 * @swagger
 * /trips/{tripId}/stops:
 *   post:
 *     summary: Add a stop to a trip (OWNER or EDITOR only)
 *     tags: [Stops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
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
 *             required: [cityId, position, arrivalDate, departureDate]
 *             properties:
 *               cityId:
 *                 type: string
 *                 format: uuid
 *               position:
 *                 type: integer
 *               arrivalDate:
 *                 type: string
 *                 format: date-time
 *               departureDate:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Stop added
 *       400:
 *         description: Missing fields
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Trip not found
 *       409:
 *         description: Position already taken on that trip
 */
router.post('/:tripId/stops', async (req, res) => {
  try {
    const { tripId } = req.params;
    const { cityId, position, arrivalDate, departureDate, notes } = req.body;

    if (!cityId || position === undefined || !arrivalDate || !departureDate) {
      return res.status(400).json({ error: 'cityId, position, arrivalDate, and departureDate are required' });
    }

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole === 'VIEWER') {
      return res.status(403).json({ error: 'Only owners and editors can add stops' });
    }

    // Check unique (tripId, position)
    const existing = await prisma.tripStop.findUnique({
      where: { tripId_position: { tripId, position } },
    });
    if (existing) {
      return res.status(409).json({ error: 'Position already taken on this trip' });
    }

    const stop = await prisma.tripStop.create({
      data: {
        tripId,
        cityId,
        position,
        arrivalDate: new Date(arrivalDate),
        departureDate: new Date(departureDate),
        notes,
      },
      include: {
        city: true,
      },
    });

    return res.status(201).json({ stop });
  } catch (err) {
    console.error('Add stop error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{tripId}/stops:
 *   get:
 *     summary: List all stops for a trip
 *     tags: [Stops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Array of stops
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Trip not found or not a member
 */
router.get('/:tripId/stops', async (req, res) => {
  try {
    const { tripId } = req.params;

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const stops = await prisma.tripStop.findMany({
      where: { tripId },
      orderBy: { position: 'asc' },
      include: {
        city: true,
      },
    });

    return res.json({ stops });
  } catch (err) {
    console.error('List stops error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ══════════════════════════════════════════════
// TRAVEL SEGMENTS
// ══════════════════════════════════════════════

/**
 * @swagger
 * /trips/{tripId}/segments:
 *   post:
 *     summary: Add a travel segment between stops (OWNER or EDITOR only)
 *     tags: [TravelSegments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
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
 *             required: [fromStopId, toStopId]
 *             properties:
 *               fromStopId:
 *                 type: string
 *                 format: uuid
 *               toStopId:
 *                 type: string
 *                 format: uuid
 *               transportType:
 *                 type: string
 *                 enum: [FLIGHT, TRAIN, BUS, CAR, FERRY, OTHER]
 *               departureAt:
 *                 type: string
 *                 format: date-time
 *               arrivalAt:
 *                 type: string
 *                 format: date-time
 *               estimatedCost:
 *                 type: number
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Segment added
 *       400:
 *         description: Missing fields or invalid stops
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Trip not found
 */
router.post('/:tripId/segments', async (req, res) => {
  try {
    const { tripId } = req.params;
    const { fromStopId, toStopId, transportType, departureAt, arrivalAt, estimatedCost, notes } = req.body;

    if (!fromStopId || !toStopId) {
      return res.status(400).json({ error: 'fromStopId and toStopId are required' });
    }

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole === 'VIEWER') {
      return res.status(403).json({ error: 'Only owners and editors can add segments' });
    }

    // Verify stops belong to this trip
    const fromStop = await prisma.tripStop.findUnique({ where: { id: fromStopId } });
    const toStop = await prisma.tripStop.findUnique({ where: { id: toStopId } });
    
    if (!fromStop || fromStop.tripId !== tripId || !toStop || toStop.tripId !== tripId) {
      return res.status(400).json({ error: 'Both stops must belong to the specified trip' });
    }

    const segment = await prisma.travelSegment.create({
      data: {
        tripId,
        fromStopId,
        toStopId,
        transportType,
        departureAt: departureAt ? new Date(departureAt) : null,
        arrivalAt: arrivalAt ? new Date(arrivalAt) : null,
        estimatedCost,
        notes,
      },
    });

    return res.status(201).json({ segment });
  } catch (err) {
    console.error('Add segment error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{tripId}/segments:
 *   get:
 *     summary: List all segments for a trip
 *     tags: [TravelSegments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Array of segments
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Trip not found or not a member
 */
router.get('/:tripId/segments', async (req, res) => {
  try {
    const { tripId } = req.params;

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const segments = await prisma.travelSegment.findMany({
      where: { tripId },
      orderBy: { departureAt: 'asc' },
      include: {
        fromStop: { include: { city: true } },
        toStop: { include: { city: true } },
      },
    });

    return res.json({ segments });
  } catch (err) {
    console.error('List segments error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ══════════════════════════════════════════════
// ITINERARY (Read-only aggregate)
// ══════════════════════════════════════════════

/**
 * @swagger
 * /trips/{tripId}/itinerary:
 *   get:
 *     summary: Get the full itinerary (stops and activities) for a trip
 *     tags: [Trips, ItineraryActivities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Full itinerary object
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Trip not found or not a member
 */
router.get('/:tripId/itinerary', async (req, res) => {
  try {
    const { tripId } = req.params;

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        stops: {
          orderBy: { position: 'asc' },
          include: {
            city: true,
            activities: {
              orderBy: [
                { scheduledDate: 'asc' },
                { position: 'asc' }
              ],
              include: {
                activity: {
                  select: { name: true, category: true, imageUrl: true, durationMin: true }
                }
              }
            }
          }
        }
      }
    });

    return res.json({ trip });
  } catch (err) {
    console.error('Get itinerary error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ══════════════════════════════════════════════
// EXPENSES & BUDGET
// ══════════════════════════════════════════════

/**
 * @swagger
 * /trips/{tripId}/expenses:
 *   post:
 *     summary: Add an expense to a trip (OWNER or EDITOR only)
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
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
 *             required: [category, title, amount]
 *             properties:
 *               itineraryActivityId:
 *                 type: string
 *                 format: uuid
 *               category:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [ESTIMATED, PAID]
 *               title:
 *                 type: string
 *               amount:
 *                 type: number
 *               currency:
 *                 type: string
 *               expenseDate:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Expense added
 *       400:
 *         description: Missing fields
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Trip not found
 */
router.post('/:tripId/expenses', async (req, res) => {
  try {
    const { tripId } = req.params;
    const { itineraryActivityId, category, status, title, amount, currency, expenseDate, notes } = req.body;

    if (!category || !title || amount === undefined) {
      return res.status(400).json({ error: 'category, title, and amount are required' });
    }

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole === 'VIEWER') {
      return res.status(403).json({ error: 'Only owners and editors can add expenses' });
    }

    const expense = await prisma.expense.create({
      data: {
        tripId,
        itineraryActivityId,
        category,
        status: status || 'ESTIMATED',
        title,
        amount,
        currency: currency || 'USD',
        expenseDate: expenseDate ? new Date(expenseDate) : null,
        notes,
      }
    });

    return res.status(201).json({ expense });
  } catch (err) {
    console.error('Add expense error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{tripId}/expenses:
 *   get:
 *     summary: List all expenses for a trip
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Array of expenses
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Trip not found or not a member
 */
router.get('/:tripId/expenses', async (req, res) => {
  try {
    const { tripId } = req.params;

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const expenses = await prisma.expense.findMany({
      where: { tripId },
      orderBy: { createdAt: 'desc' },
      include: {
        itineraryActivity: {
          select: {
            id: true,
            activity: {
              select: { name: true }
            }
          }
        }
      }
    });

    return res.json({ expenses });
  } catch (err) {
    console.error('List expenses error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{tripId}/budget:
 *   get:
 *     summary: Get trip budget summary
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Budget summary object
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Trip not found or not a member
 */
router.get('/:tripId/budget', async (req, res) => {
  try {
    const { tripId } = req.params;

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      select: { budget: true }
    });

    const expenses = await prisma.expense.findMany({
      where: { tripId },
      include: {
        itineraryActivity: {
          include: {
            stop: {
              include: { city: true }
            }
          }
        }
      }
    });

    let total = 0;
    const byCategoryMap = {};
    const byStopMap = {};

    for (const exp of expenses) {
      total += exp.amount;

      // Group by category
      if (!byCategoryMap[exp.category]) {
        byCategoryMap[exp.category] = 0;
      }
      byCategoryMap[exp.category] += exp.amount;

      // Group by stop
      if (exp.itineraryActivity?.stop) {
        const stop = exp.itineraryActivity.stop;
        const stopKey = stop.id;
        if (!byStopMap[stopKey]) {
          byStopMap[stopKey] = {
            stopId: stop.id,
            city: stop.city.name,
            total: 0
          };
        }
        byStopMap[stopKey].total += exp.amount;
      }
    }

    const byCategory = Object.keys(byCategoryMap).map(cat => ({
      category: cat,
      total: byCategoryMap[cat]
    }));

    const byStop = Object.values(byStopMap);
    
    const overBudget = trip.budget !== null ? (total > trip.budget) : false;

    return res.json({
      tripBudget: trip.budget,
      total,
      byCategory,
      byStop,
      overBudget
    });

  } catch (err) {
    console.error('Get budget error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ══════════════════════════════════════════════
// TRIP SHARE
// ══════════════════════════════════════════════

/**
 * @swagger
 * /trips/{tripId}/share:
 *   post:
 *     summary: Generate or reactivate a shareable link for a trip (OWNER only)
 *     tags: [TripShare]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       201:
 *         description: TripShare generated or reactivated
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Only the owner can share the trip
 *       404:
 *         description: Trip not found
 */
router.post('/:tripId/share', async (req, res) => {
  try {
    const { tripId } = req.params;

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole !== 'OWNER') {
      return res.status(403).json({ error: 'Only the owner can share this trip' });
    }

    const existingShare = await prisma.tripShare.findUnique({
      where: { tripId }
    });

    let tripShare;

    await prisma.$transaction(async (tx) => {
      // Set trip visibility to PUBLIC
      await tx.trip.update({
        where: { id: tripId },
        data: { visibility: 'PUBLIC' }
      });

      if (existingShare) {
        tripShare = await tx.tripShare.update({
          where: { tripId },
          data: { isActive: true }
        });
      } else {
        const token = crypto.randomBytes(16).toString('hex');
        tripShare = await tx.tripShare.create({
          data: {
            tripId,
            token,
            isActive: true,
          }
        });
      }
    });

    return res.status(201).json(tripShare);
  } catch (err) {
    console.error('Share trip error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{tripId}/share:
 *   get:
 *     summary: Get the TripShare info for a trip
 *     tags: [TripShare]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: TripShare details
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: TripShare not found or caller not a member
 */
router.get('/:tripId/share', async (req, res) => {
  try {
    const { tripId } = req.params;

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const tripShare = await prisma.tripShare.findUnique({
      where: { tripId }
    });

    if (!tripShare) {
      return res.status(404).json({ error: 'No share found for this trip' });
    }

    return res.json(tripShare);
  } catch (err) {
    console.error('Get TripShare error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /trips/{tripId}/share:
 *   delete:
 *     summary: Revoke sharing for a trip (OWNER only)
 *     tags: [TripShare]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Sharing revoked
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Only the owner can revoke sharing
 *       404:
 *         description: Trip not found
 */
router.delete('/:tripId/share', async (req, res) => {
  try {
    const { tripId } = req.params;

    const callerRole = await getCallerRole(tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole !== 'OWNER') {
      return res.status(403).json({ error: 'Only the owner can revoke sharing' });
    }

    await prisma.$transaction(async (tx) => {
      await tx.trip.update({
        where: { id: tripId },
        data: { visibility: 'PRIVATE' }
      });

      await tx.tripShare.update({
        where: { tripId },
        data: { isActive: false }
      });
    });

    return res.status(204).send();
  } catch (err) {
    console.error('Revoke TripShare error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
