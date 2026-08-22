import { Router } from 'express';
import validate from '../middleware/validate.js';
import {
  createTrip, listTrips, getTrip, updateTrip, deleteTrip,
  addMember, listMembers, updateMemberRole, removeMember,
  addStop, listStops, addSegment, listSegments, getItinerary,
  addExpense, listExpenses, getBudget, generateShare, getShare, revokeShare
} from '../controllers/tripController.js';
import {
  createTripSchema, updateTripSchema, addMemberSchema, updateMemberRoleSchema,
  addStopSchema, addSegmentSchema, addExpenseSchema
} from '../validators/trip.validator.js';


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
router.post('/', validate(createTripSchema), createTrip);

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
router.get('/', listTrips);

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
router.get('/:id', getTrip);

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
router.put('/:id', validate(updateTripSchema), updateTrip);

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
router.delete('/:id', deleteTrip);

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
router.post('/:tripId/members', validate(addMemberSchema), addMember);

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
router.get('/:tripId/members', listMembers);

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
router.put('/:tripId/members/:userId', validate(updateMemberRoleSchema), updateMemberRole);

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
router.delete('/:tripId/members/:userId', removeMember);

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
router.post('/:tripId/stops', validate(addStopSchema), addStop);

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
router.get('/:tripId/stops', listStops);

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
router.post('/:tripId/segments', validate(addSegmentSchema), addSegment);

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
router.get('/:tripId/segments', listSegments);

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
router.get('/:tripId/itinerary', getItinerary);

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
router.post('/:tripId/expenses', validate(addExpenseSchema), addExpense);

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
router.get('/:tripId/expenses', listExpenses);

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
router.get('/:tripId/budget', getBudget);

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
router.post('/:tripId/share', generateShare);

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
router.get('/:tripId/share', getShare);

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
router.delete('/:tripId/share', revokeShare);

export default router;
