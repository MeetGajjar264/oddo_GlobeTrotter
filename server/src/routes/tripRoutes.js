const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { dbGet, dbAll, dbRun } = require('../db/database');
const { requireAuth, optionalAuth } = require('../middleware/auth');

// GET /api/trips - List trips for current user
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, search } = req.query;

    let query = `
      SELECT t.*,
        COUNT(DISTINCT s.id) as stop_count,
        COUNT(DISTINCT a.id) as activity_count,
        COALESCE(SUM(e.amount), 0) as total_expenses,
        GROUP_CONCAT(DISTINCT c.name) as visited_cities
      FROM trips t
      LEFT JOIN trip_stops s ON t.id = s.trip_id
      LEFT JOIN cities c ON s.city_id = c.id
      LEFT JOIN trip_activities a ON s.id = a.stop_id
      LEFT JOIN expenses e ON t.id = e.trip_id
      WHERE t.user_id = ?
    `;

    const params = [userId];

    if (status && ['ongoing', 'upcoming', 'completed'].includes(status)) {
      query += ` AND t.status = ?`;
      params.push(status);
    }

    if (search) {
      query += ` AND (t.title LIKE ? OR t.description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ` GROUP BY t.id ORDER BY t.start_date ASC`;

    const trips = await dbAll(query, params);

    // Get stops preview for each trip
    for (const trip of trips) {
      const stops = await dbAll(`
        SELECT s.*, c.name as city_name, c.country as city_country, c.image_url as city_image, c.cost_index
        FROM trip_stops s
        JOIN cities c ON s.city_id = c.id
        WHERE s.trip_id = ?
        ORDER BY s.stop_order ASC
      `, [trip.id]);
      trip.stops = stops;
    }

    return res.json({ trips });
  } catch (error) {
    console.error('Fetch trips error:', error);
    return res.status(500).json({ error: 'Server error retrieving trips.' });
  }
});

// POST /api/trips - Create a new trip
router.post('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, start_date, end_date, total_budget, cover_image, stops } = req.body;

    if (!title || !start_date || !end_date) {
      return res.status(400).json({ error: 'Trip title, start date, and end date are required.' });
    }

    if (new Date(end_date) < new Date(start_date)) {
      return res.status(400).json({ error: 'End date cannot be earlier than start date.' });
    }

    const tripId = uuidv4();
    const shareToken = `${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Math.random().toString(36).substring(2, 7)}`;
    
    // Determine status automatically based on dates or default
    const now = new Date().toISOString().split('T')[0];
    let tripStatus = 'upcoming';
    if (end_date < now) {
      tripStatus = 'completed';
    } else if (start_date <= now && end_date >= now) {
      tripStatus = 'ongoing';
    }

    const defaultCover = cover_image || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1000&auto=format&fit=crop&q=80';

    await dbRun(`
      INSERT INTO trips (id, user_id, title, description, start_date, end_date, total_budget, cover_image, status, is_public, share_token)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      tripId,
      userId,
      title.trim(),
      description || 'Exciting travel itinerary created on GlobeTrotter.',
      start_date,
      end_date,
      parseFloat(total_budget) || 1500.0,
      defaultCover,
      tripStatus,
      0,
      shareToken
    ]);

    // Insert initial stops if provided
    if (Array.isArray(stops) && stops.length > 0) {
      for (let i = 0; i < stops.length; i++) {
        const stop = stops[i];
        const stopId = uuidv4();
        await dbRun(`
          INSERT INTO trip_stops (id, trip_id, city_id, stop_order, start_date, end_date, allocated_budget, accommodation_name, accommodation_cost, transport_mode, transport_cost, notes)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          stopId,
          tripId,
          stop.city_id,
          i + 1,
          stop.start_date || start_date,
          stop.end_date || end_date,
          parseFloat(stop.allocated_budget) || 500.0,
          stop.accommodation_name || 'Boutique Hotel / Resort',
          parseFloat(stop.accommodation_cost) || 0.0,
          stop.transport_mode || 'Flight',
          parseFloat(stop.transport_cost) || 0.0,
          stop.notes || ''
        ]);
      }
    }

    const createdTrip = await dbGet('SELECT * FROM trips WHERE id = ?', [tripId]);
    return res.status(201).json({
      message: 'Trip created successfully!',
      trip: createdTrip
    });
  } catch (error) {
    console.error('Create trip error:', error);
    return res.status(500).json({ error: 'Server error creating trip.' });
  }
});

// GET /api/trips/:id - Get full trip details
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user.id : null;

    const trip = await dbGet('SELECT * FROM trips WHERE id = ?', [id]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found.' });
    }

    // Access check: allow if public or belongs to user
    if (!trip.is_public && trip.user_id !== userId) {
      return res.status(403).json({ error: 'You do not have permission to view this private trip.' });
    }

    // Creator info
    const creator = await dbGet('SELECT id, first_name, last_name, avatar_url, city, country FROM users WHERE id = ?', [trip.user_id]);

    // Stops with cities details
    const stops = await dbAll(`
      SELECT s.*, 
        c.name as city_name, c.country as city_country, c.region as city_region,
        c.latitude, c.longitude, c.image_url as city_image, c.cost_index, c.currency, c.daily_budget_estimate
      FROM trip_stops s
      JOIN cities c ON s.city_id = c.id
      WHERE s.trip_id = ?
      ORDER BY s.stop_order ASC
    `, [id]);

    // Activities for each stop
    for (const stop of stops) {
      const activities = await dbAll(`
        SELECT a.*, ac.rating as catalog_rating, ac.image_url as catalog_image
        FROM trip_activities a
        LEFT JOIN activities_catalog ac ON a.catalog_activity_id = ac.id
        WHERE a.stop_id = ?
        ORDER BY a.scheduled_date ASC, a.time_slot ASC
      `, [stop.id]);
      stop.activities = activities;
    }

    // Expenses
    const expenses = await dbAll(`
      SELECT * FROM expenses WHERE trip_id = ? ORDER BY expense_date DESC
    `, [id]);

    // Financial breakdown by category calculation
    const expenseTotalsByCategory = {};
    let totalSpent = 0;

    expenses.forEach((e) => {
      const cat = e.category || 'Other';
      expenseTotalsByCategory[cat] = (expenseTotalsByCategory[cat] || 0) + parseFloat(e.amount);
      totalSpent += parseFloat(e.amount);
    });

    // Also factor in planned costs from stops and activities
    let plannedAccommodationTotal = 0;
    let plannedTransportTotal = 0;
    let plannedActivitiesTotal = 0;

    stops.forEach((s) => {
      plannedAccommodationTotal += (parseFloat(s.accommodation_cost) || 0);
      plannedTransportTotal += (parseFloat(s.transport_cost) || 0);
      if (Array.isArray(s.activities)) {
        s.activities.forEach((act) => {
          plannedActivitiesTotal += (parseFloat(act.cost) || 0);
        });
      }
    });

    const plannedTotal = plannedAccommodationTotal + plannedTransportTotal + plannedActivitiesTotal;

    return res.json({
      trip,
      creator,
      stops,
      expenses,
      financials: {
        totalBudget: trip.total_budget,
        totalSpent,
        remainingBudget: trip.total_budget - totalSpent,
        isOverBudget: totalSpent > trip.total_budget,
        plannedTotal,
        plannedBreakdown: {
          accommodation: plannedAccommodationTotal,
          transport: plannedTransportTotal,
          activities: plannedActivitiesTotal
        },
        expenseBreakdownByCategory: expenseTotalsByCategory
      }
    });
  } catch (error) {
    console.error('Get trip details error:', error);
    return res.status(500).json({ error: 'Server error retrieving trip details.' });
  }
});

// PUT /api/trips/:id - Update trip details
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { title, description, start_date, end_date, total_budget, cover_image, status, is_public } = req.body;

    const trip = await dbGet('SELECT * FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    await dbRun(`
      UPDATE trips
      SET title = ?, description = ?, start_date = ?, end_date = ?, total_budget = ?, cover_image = ?, status = ?, is_public = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      title || trip.title,
      description !== undefined ? description : trip.description,
      start_date || trip.start_date,
      end_date || trip.end_date,
      total_budget !== undefined ? parseFloat(total_budget) : trip.total_budget,
      cover_image || trip.cover_image,
      status || trip.status,
      is_public !== undefined ? (is_public ? 1 : 0) : trip.is_public,
      id
    ]);

    const updated = await dbGet('SELECT * FROM trips WHERE id = ?', [id]);
    return res.json({ message: 'Trip updated successfully.', trip: updated });
  } catch (error) {
    console.error('Update trip error:', error);
    return res.status(500).json({ error: 'Server error updating trip.' });
  }
});

// DELETE /api/trips/:id - Delete trip
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const trip = await dbGet('SELECT id FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    await dbRun('DELETE FROM trips WHERE id = ?', [id]);
    return res.json({ message: 'Trip deleted successfully.' });
  } catch (error) {
    console.error('Delete trip error:', error);
    return res.status(500).json({ error: 'Server error deleting trip.' });
  }
});

// POST /api/trips/:id/stops - Add a stop
router.post('/:id/stops', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { city_id, start_date, end_date, allocated_budget, accommodation_name, accommodation_cost, transport_mode, transport_cost, notes } = req.body;

    const trip = await dbGet('SELECT id, start_date, end_date FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    if (!city_id) {
      return res.status(400).json({ error: 'Please select a destination city.' });
    }

    const maxOrder = await dbGet('SELECT MAX(stop_order) as max_order FROM trip_stops WHERE trip_id = ?', [id]);
    const nextOrder = (maxOrder && maxOrder.max_order ? maxOrder.max_order : 0) + 1;

    const stopId = uuidv4();
    await dbRun(`
      INSERT INTO trip_stops (id, trip_id, city_id, stop_order, start_date, end_date, allocated_budget, accommodation_name, accommodation_cost, transport_mode, transport_cost, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      stopId,
      id,
      city_id,
      nextOrder,
      start_date || trip.start_date,
      end_date || trip.end_date,
      parseFloat(allocated_budget) || 400.0,
      accommodation_name || '',
      parseFloat(accommodation_cost) || 0.0,
      transport_mode || 'Train',
      parseFloat(transport_cost) || 0.0,
      notes || ''
    ]);

    const createdStop = await dbGet(`
      SELECT s.*, c.name as city_name, c.country as city_country, c.region as city_region, c.image_url as city_image
      FROM trip_stops s
      JOIN cities c ON s.city_id = c.id
      WHERE s.id = ?
    `, [stopId]);

    createdStop.activities = [];
    return res.status(201).json({ message: 'Stop added successfully.', stop: createdStop });
  } catch (error) {
    console.error('Add stop error:', error);
    return res.status(500).json({ error: 'Server error adding stop.' });
  }
});

// PUT /api/trips/:id/stops/:stopId - Update stop
router.put('/:id/stops/:stopId', requireAuth, async (req, res) => {
  try {
    const { id, stopId } = req.params;
    const userId = req.user.id;
    const { start_date, end_date, allocated_budget, accommodation_name, accommodation_cost, transport_mode, transport_cost, notes } = req.body;

    const trip = await dbGet('SELECT id FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    const currentStop = await dbGet('SELECT * FROM trip_stops WHERE id = ? AND trip_id = ?', [stopId, id]);
    if (!currentStop) {
      return res.status(404).json({ error: 'Stop not found.' });
    }

    await dbRun(`
      UPDATE trip_stops
      SET start_date = ?, end_date = ?, allocated_budget = ?, accommodation_name = ?, accommodation_cost = ?, transport_mode = ?, transport_cost = ?, notes = ?
      WHERE id = ?
    `, [
      start_date || currentStop.start_date,
      end_date || currentStop.end_date,
      allocated_budget !== undefined ? parseFloat(allocated_budget) : currentStop.allocated_budget,
      accommodation_name !== undefined ? accommodation_name : currentStop.accommodation_name,
      accommodation_cost !== undefined ? parseFloat(accommodation_cost) : currentStop.accommodation_cost,
      transport_mode !== undefined ? transport_mode : currentStop.transport_mode,
      transport_cost !== undefined ? parseFloat(transport_cost) : currentStop.transport_cost,
      notes !== undefined ? notes : currentStop.notes,
      stopId
    ]);

    const updated = await dbGet(`
      SELECT s.*, c.name as city_name, c.country as city_country, c.region as city_region, c.image_url as city_image
      FROM trip_stops s
      JOIN cities c ON s.city_id = c.id
      WHERE s.id = ?
    `, [stopId]);

    return res.json({ message: 'Stop updated successfully.', stop: updated });
  } catch (error) {
    console.error('Update stop error:', error);
    return res.status(500).json({ error: 'Server error updating stop.' });
  }
});

// DELETE /api/trips/:id/stops/:stopId - Delete stop
router.delete('/:id/stops/:stopId', requireAuth, async (req, res) => {
  try {
    const { id, stopId } = req.params;
    const userId = req.user.id;

    const trip = await dbGet('SELECT id FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    await dbRun('DELETE FROM trip_stops WHERE id = ? AND trip_id = ?', [stopId, id]);
    return res.json({ message: 'Stop removed from trip.' });
  } catch (error) {
    console.error('Delete stop error:', error);
    return res.status(500).json({ error: 'Server error deleting stop.' });
  }
});

// POST /api/trips/:id/stops/reorder - Reorder stops
router.post('/:id/stops/reorder', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { stopIds } = req.body; // Array of stop IDs in new order

    const trip = await dbGet('SELECT id FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    if (Array.isArray(stopIds)) {
      for (let i = 0; i < stopIds.length; i++) {
        await dbRun('UPDATE trip_stops SET stop_order = ? WHERE id = ? AND trip_id = ?', [i + 1, stopIds[i], id]);
      }
    }

    return res.json({ message: 'Stops reordered successfully.' });
  } catch (error) {
    console.error('Reorder stops error:', error);
    return res.status(500).json({ error: 'Server error reordering stops.' });
  }
});

// POST /api/trips/:id/stops/:stopId/activities - Add activity to stop
router.post('/:id/stops/:stopId/activities', requireAuth, async (req, res) => {
  try {
    const { id, stopId } = req.params;
    const userId = req.user.id;
    const { catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes } = req.body;

    const trip = await dbGet('SELECT id FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    const stop = await dbGet('SELECT * FROM trip_stops WHERE id = ? AND trip_id = ?', [stopId, id]);
    if (!stop) {
      return res.status(404).json({ error: 'Stop not found.' });
    }

    const actId = uuidv4();
    await dbRun(`
      INSERT INTO trip_activities (id, stop_id, catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      actId,
      stopId,
      catalog_activity_id || null,
      custom_title || 'New Activity',
      category || 'Sightseeing',
      scheduled_date || stop.start_date,
      time_slot || '10:00 AM',
      parseFloat(cost) || 0.0,
      parseInt(duration_minutes) || 120,
      location_name || '',
      notes || '',
      0
    ]);

    const createdActivity = await dbGet('SELECT * FROM trip_activities WHERE id = ?', [actId]);
    return res.status(201).json({ message: 'Activity scheduled successfully.', activity: createdActivity });
  } catch (error) {
    console.error('Add activity error:', error);
    return res.status(500).json({ error: 'Server error scheduling activity.' });
  }
});

// PUT /api/trips/:id/activities/:activityId - Update activity
router.put('/:id/activities/:activityId', requireAuth, async (req, res) => {
  try {
    const { id, activityId } = req.params;
    const userId = req.user.id;
    const { custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed } = req.body;

    const trip = await dbGet('SELECT id FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    const activity = await dbGet('SELECT * FROM trip_activities WHERE id = ?', [activityId]);
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found.' });
    }

    await dbRun(`
      UPDATE trip_activities
      SET custom_title = ?, category = ?, scheduled_date = ?, time_slot = ?, cost = ?, duration_minutes = ?, location_name = ?, notes = ?, is_completed = ?
      WHERE id = ?
    `, [
      custom_title || activity.custom_title,
      category || activity.category,
      scheduled_date || activity.scheduled_date,
      time_slot || activity.time_slot,
      cost !== undefined ? parseFloat(cost) : activity.cost,
      duration_minutes !== undefined ? parseInt(duration_minutes) : activity.duration_minutes,
      location_name !== undefined ? location_name : activity.location_name,
      notes !== undefined ? notes : activity.notes,
      is_completed !== undefined ? (is_completed ? 1 : 0) : activity.is_completed,
      activityId
    ]);

    const updated = await dbGet('SELECT * FROM trip_activities WHERE id = ?', [activityId]);
    return res.json({ message: 'Activity updated.', activity: updated });
  } catch (error) {
    console.error('Update activity error:', error);
    return res.status(500).json({ error: 'Server error updating activity.' });
  }
});

// DELETE /api/trips/:id/activities/:activityId - Delete activity
router.delete('/:id/activities/:activityId', requireAuth, async (req, res) => {
  try {
    const { id, activityId } = req.params;
    const userId = req.user.id;

    const trip = await dbGet('SELECT id FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    await dbRun('DELETE FROM trip_activities WHERE id = ?', [activityId]);
    return res.json({ message: 'Activity removed.' });
  } catch (error) {
    console.error('Delete activity error:', error);
    return res.status(500).json({ error: 'Server error removing activity.' });
  }
});

// POST /api/trips/:id/expenses - Add an expense
router.post('/:id/expenses', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { category, description, amount, expense_date, stop_id } = req.body;

    const trip = await dbGet('SELECT id FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    if (!category || !description || !amount) {
      return res.status(400).json({ error: 'Category, description, and amount are required.' });
    }

    const expenseId = uuidv4();
    await dbRun(`
      INSERT INTO expenses (id, trip_id, stop_id, category, description, amount, expense_date)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      expenseId,
      id,
      stop_id || null,
      category,
      description.trim(),
      parseFloat(amount),
      expense_date || new Date().toISOString().split('T')[0]
    ]);

    const created = await dbGet('SELECT * FROM expenses WHERE id = ?', [expenseId]);
    return res.status(201).json({ message: 'Expense recorded successfully.', expense: created });
  } catch (error) {
    console.error('Add expense error:', error);
    return res.status(500).json({ error: 'Server error recording expense.' });
  }
});

// DELETE /api/trips/:id/expenses/:expenseId - Delete expense
router.delete('/:id/expenses/:expenseId', requireAuth, async (req, res) => {
  try {
    const { id, expenseId } = req.params;
    const userId = req.user.id;

    const trip = await dbGet('SELECT id FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    await dbRun('DELETE FROM expenses WHERE id = ? AND trip_id = ?', [expenseId, id]);
    return res.json({ message: 'Expense removed.' });
  } catch (error) {
    console.error('Delete expense error:', error);
    return res.status(500).json({ error: 'Server error removing expense.' });
  }
});

// POST /api/trips/:id/clone - Duplicate trip for user
router.post('/:id/clone', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user.id;

    const sourceTrip = await dbGet('SELECT * FROM trips WHERE id = ?', [id]);
    if (!sourceTrip) {
      return res.status(404).json({ error: 'Source trip not found.' });
    }

    const newTripId = uuidv4();
    const newShareToken = `${sourceTrip.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-copy-${Math.random().toString(36).substring(2, 6)}`;

    // Create cloned trip
    await dbRun(`
      INSERT INTO trips (id, user_id, title, description, start_date, end_date, total_budget, cover_image, status, is_public, share_token)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      newTripId,
      currentUserId,
      `Copy of ${sourceTrip.title}`,
      sourceTrip.description,
      sourceTrip.start_date,
      sourceTrip.end_date,
      sourceTrip.total_budget,
      sourceTrip.cover_image,
      'upcoming',
      0,
      newShareToken
    ]);

    // Clone stops & activities
    const sourceStops = await dbAll('SELECT * FROM trip_stops WHERE trip_id = ? ORDER BY stop_order ASC', [id]);
    for (const stop of sourceStops) {
      const newStopId = uuidv4();
      await dbRun(`
        INSERT INTO trip_stops (id, trip_id, city_id, stop_order, start_date, end_date, allocated_budget, accommodation_name, accommodation_cost, transport_mode, transport_cost, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        newStopId,
        newTripId,
        stop.city_id,
        stop.stop_order,
        stop.start_date,
        stop.end_date,
        stop.allocated_budget,
        stop.accommodation_name,
        stop.accommodation_cost,
        stop.transport_mode,
        stop.transport_cost,
        stop.notes
      ]);

      const sourceActivities = await dbAll('SELECT * FROM trip_activities WHERE stop_id = ?', [stop.id]);
      for (const act of sourceActivities) {
        await dbRun(`
          INSERT INTO trip_activities (id, stop_id, catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          uuidv4(),
          newStopId,
          act.catalog_activity_id,
          act.custom_title,
          act.category,
          act.scheduled_date,
          act.time_slot,
          act.cost,
          act.duration_minutes,
          act.location_name,
          act.notes,
          0
        ]);
      }
    }

    // Increment copies count on source trip
    await dbRun('UPDATE trips SET copies_count = copies_count + 1 WHERE id = ?', [id]);

    const clonedTrip = await dbGet('SELECT * FROM trips WHERE id = ?', [newTripId]);
    return res.status(201).json({
      message: 'Trip copied to your account successfully!',
      trip: clonedTrip
    });
  } catch (error) {
    console.error('Clone trip error:', error);
    return res.status(500).json({ error: 'Server error copying trip.' });
  }
});

// POST /api/trips/:id/publish - Toggle public status
router.post('/:id/publish', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { is_public } = req.body;

    const trip = await dbGet('SELECT * FROM trips WHERE id = ? AND user_id = ?', [id, userId]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    }

    const newPublicState = is_public ? 1 : 0;
    await dbRun('UPDATE trips SET is_public = ? WHERE id = ?', [newPublicState, id]);

    return res.json({
      message: newPublicState ? 'Trip published to Community Hub!' : 'Trip is now private.',
      is_public: !!newPublicState,
      share_token: trip.share_token
    });
  } catch (error) {
    console.error('Publish trip error:', error);
    return res.status(500).json({ error: 'Server error publishing trip.' });
  }
});

module.exports = router;
