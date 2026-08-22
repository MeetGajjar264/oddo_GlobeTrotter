const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { dbGet, dbAll, dbRun } = require('../db/database');
const { optionalAuth, requireAuth } = require('../middleware/auth');

// GET /api/community/trips - Browse public shared itineraries
router.get('/trips', optionalAuth, async (req, res) => {
  try {
    const { search, sort } = req.query;

    let sql = `
      SELECT t.*,
        u.first_name, u.last_name, u.avatar_url, u.city as user_city, u.country as user_country,
        COUNT(DISTINCT s.id) as stop_count,
        COUNT(DISTINCT a.id) as activity_count,
        GROUP_CONCAT(DISTINCT c.name) as visited_cities
      FROM trips t
      JOIN users u ON t.user_id = u.id
      LEFT JOIN trip_stops s ON t.id = s.trip_id
      LEFT JOIN cities c ON s.city_id = c.id
      LEFT JOIN trip_activities a ON s.id = a.stop_id
      WHERE t.is_public = 1
    `;
    const params = [];

    if (search) {
      sql += ` AND (t.title LIKE ? OR t.description LIKE ? OR c.name LIKE ? OR c.country LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ` GROUP BY t.id`;

    if (sort === 'popular') {
      sql += ` ORDER BY t.views_count DESC, t.copies_count DESC`;
    } else if (sort === 'copies') {
      sql += ` ORDER BY t.copies_count DESC`;
    } else if (sort === 'budget_asc') {
      sql += ` ORDER BY t.total_budget ASC`;
    } else if (sort === 'budget_desc') {
      sql += ` ORDER BY t.total_budget DESC`;
    } else {
      sql += ` ORDER BY t.created_at DESC`;
    }

    const publicTrips = await dbAll(sql, params);

    // Attach stops list for quick visual badges
    for (const trip of publicTrips) {
      const stops = await dbAll(`
        SELECT s.id, s.start_date, s.end_date, c.name as city_name, c.country as city_country, c.image_url as city_image
        FROM trip_stops s
        JOIN cities c ON s.city_id = c.id
        WHERE s.trip_id = ?
        ORDER BY s.stop_order ASC
      `, [trip.id]);
      trip.stops = stops;
    }

    return res.json({ trips: publicTrips });
  } catch (error) {
    console.error('Error fetching community trips:', error);
    return res.status(500).json({ error: 'Server error retrieving community itineraries.' });
  }
});

// GET /api/community/trips/share/:token - Get Public Shared Itinerary by unique share token
router.get('/trips/share/:token', optionalAuth, async (req, res) => {
  try {
    const { token } = req.params;

    const trip = await dbGet('SELECT * FROM trips WHERE share_token = ?', [token]);
    if (!trip) {
      return res.status(404).json({ error: 'Shared itinerary not found or invalid link.' });
    }

    // Increment views count
    await dbRun('UPDATE trips SET views_count = views_count + 1 WHERE id = ?', [trip.id]);

    const creator = await dbGet('SELECT id, first_name, last_name, avatar_url, city, country, bio FROM users WHERE id = ?', [trip.user_id]);

    const stops = await dbAll(`
      SELECT s.*, 
        c.name as city_name, c.country as city_country, c.region as city_region,
        c.latitude, c.longitude, c.image_url as city_image, c.cost_index, c.currency, c.daily_budget_estimate
      FROM trip_stops s
      JOIN cities c ON s.city_id = c.id
      WHERE s.trip_id = ?
      ORDER BY s.stop_order ASC
    `, [trip.id]);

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

    const expenses = await dbAll('SELECT * FROM expenses WHERE trip_id = ?', [trip.id]);

    return res.json({
      trip,
      creator,
      stops,
      expenses,
      isReadOnly: true
    });
  } catch (error) {
    console.error('Error fetching shared trip by token:', error);
    return res.status(500).json({ error: 'Server error retrieving shared trip.' });
  }
});

// POST /api/community/trips/:id/copy - Clone a Community trip
router.post('/trips/:id/copy', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user.id;

    const sourceTrip = await dbGet('SELECT * FROM trips WHERE id = ?', [id]);
    if (!sourceTrip) {
      return res.status(404).json({ error: 'Trip not found.' });
    }

    const newTripId = uuidv4();
    const newShareToken = `${sourceTrip.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-copy-${Math.random().toString(36).substring(2, 6)}`;

    await dbRun(`
      INSERT INTO trips (id, user_id, title, description, start_date, end_date, total_budget, cover_image, status, is_public, share_token)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      newTripId,
      currentUserId,
      `Cloned: ${sourceTrip.title}`,
      sourceTrip.description,
      sourceTrip.start_date,
      sourceTrip.end_date,
      sourceTrip.total_budget,
      sourceTrip.cover_image,
      'upcoming',
      0,
      newShareToken
    ]);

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

    // Increment copies_count
    await dbRun('UPDATE trips SET copies_count = copies_count + 1 WHERE id = ?', [id]);

    const clonedTrip = await dbGet('SELECT * FROM trips WHERE id = ?', [newTripId]);
    return res.status(201).json({
      message: `"${sourceTrip.title}" has been copied into your personal trips!`,
      trip: clonedTrip
    });
  } catch (error) {
    console.error('Error copying trip:', error);
    return res.status(500).json({ error: 'Server error cloning trip.' });
  }
});

module.exports = router;
