const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { dbGet, dbAll, dbRun } = require('../db/database');
const { requireAuth, optionalAuth } = require('../middleware/auth');

// GET /api/cities - Search & Filter Cities
router.get('/cities', optionalAuth, async (req, res) => {
  try {
    const { query, region, minCost, maxCost, minPopularity } = req.query;
    const userId = req.user ? req.user.id : null;

    let sql = `
      SELECT c.*,
        (SELECT COUNT(*) FROM activities_catalog ac WHERE ac.city_id = c.id) as activity_count
        ${userId ? `, (SELECT COUNT(*) FROM saved_destinations sd WHERE sd.city_id = c.id AND sd.user_id = '${userId}') as is_saved` : ', 0 as is_saved'}
      FROM cities c
      WHERE 1=1
    `;
    const params = [];

    if (query) {
      sql += ` AND (c.name LIKE ? OR c.country LIKE ? OR c.description LIKE ?)`;
      params.push(`%${query}%`, `%${query}%`, `%${query}%`);
    }

    if (region && region !== 'All') {
      sql += ` AND c.region = ?`;
      params.push(region);
    }

    if (minCost) {
      sql += ` AND c.cost_index >= ?`;
      params.push(parseFloat(minCost));
    }

    if (maxCost) {
      sql += ` AND c.cost_index <= ?`;
      params.push(parseFloat(maxCost));
    }

    if (minPopularity) {
      sql += ` AND c.popularity_score >= ?`;
      params.push(parseInt(minPopularity));
    }

    sql += ` ORDER BY c.popularity_score DESC`;

    const cities = await dbAll(sql, params);
    return res.json({ cities });
  } catch (error) {
    console.error('Error fetching cities:', error);
    return res.status(500).json({ error: 'Server error retrieving cities.' });
  }
});

// GET /api/cities/:id - Get City Details & Activities
router.get('/cities/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user.id : null;

    const city = await dbGet(`
      SELECT c.*
      ${userId ? `, (SELECT COUNT(*) FROM saved_destinations sd WHERE sd.city_id = c.id AND sd.user_id = '${userId}') as is_saved` : ', 0 as is_saved'}
      FROM cities c
      WHERE c.id = ?
    `, [id]);

    if (!city) {
      return res.status(404).json({ error: 'City not found.' });
    }

    const activities = await dbAll('SELECT * FROM activities_catalog WHERE city_id = ? ORDER BY rating DESC', [id]);
    return res.json({ city, activities });
  } catch (error) {
    console.error('Error getting city details:', error);
    return res.status(500).json({ error: 'Server error retrieving city details.' });
  }
});

// GET /api/activities - Search & Filter Activities
router.get('/activities', async (req, res) => {
  try {
    const { city_id, category, query, maxPrice, maxDuration } = req.query;

    let sql = `
      SELECT ac.*, c.name as city_name, c.country as city_country
      FROM activities_catalog ac
      JOIN cities c ON ac.city_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (city_id) {
      sql += ` AND ac.city_id = ?`;
      params.push(city_id);
    }

    if (category && category !== 'All') {
      sql += ` AND ac.category = ?`;
      params.push(category);
    }

    if (query) {
      sql += ` AND (ac.title LIKE ? OR ac.description LIKE ? OR ac.highlights LIKE ?)`;
      params.push(`%${query}%`, `%${query}%`, `%${query}%`);
    }

    if (maxPrice) {
      sql += ` AND ac.estimated_cost <= ?`;
      params.push(parseFloat(maxPrice));
    }

    if (maxDuration) {
      sql += ` AND ac.duration_minutes <= ?`;
      params.push(parseInt(maxDuration));
    }

    sql += ` ORDER BY ac.rating DESC`;

    const activities = await dbAll(sql, params);
    return res.json({ activities });
  } catch (error) {
    console.error('Error fetching activities:', error);
    return res.status(500).json({ error: 'Server error retrieving activities.' });
  }
});

// GET /api/saved-destinations - Get user wishlist
router.get('/saved-destinations', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const destinations = await dbAll(`
      SELECT sd.id as save_id, sd.saved_at, sd.notes as user_notes, c.*
      FROM saved_destinations sd
      JOIN cities c ON sd.city_id = c.id
      WHERE sd.user_id = ?
      ORDER BY sd.saved_at DESC
    `, [userId]);

    return res.json({ destinations });
  } catch (error) {
    console.error('Error fetching saved destinations:', error);
    return res.status(500).json({ error: 'Server error retrieving saved destinations.' });
  }
});

// POST /api/saved-destinations - Save / Bookmark a City
router.post('/saved-destinations', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { city_id, notes } = req.body;

    if (!city_id) {
      return res.status(400).json({ error: 'City ID is required.' });
    }

    const existing = await dbGet('SELECT id FROM saved_destinations WHERE user_id = ? AND city_id = ?', [userId, city_id]);
    if (existing) {
      return res.json({ message: 'Destination already in wishlist.' });
    }

    const saveId = uuidv4();
    await dbRun(`
      INSERT INTO saved_destinations (id, user_id, city_id, notes)
      VALUES (?, ?, ?, ?)
    `, [saveId, userId, city_id, notes || '']);

    return res.status(201).json({ message: 'Destination saved to wishlist!' });
  } catch (error) {
    console.error('Error saving destination:', error);
    return res.status(500).json({ error: 'Server error saving destination.' });
  }
});

// DELETE /api/saved-destinations/:cityId - Remove from wishlist
router.delete('/saved-destinations/:cityId', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { cityId } = req.params;

    await dbRun('DELETE FROM saved_destinations WHERE user_id = ? AND city_id = ?', [userId, cityId]);
    return res.json({ message: 'Destination removed from wishlist.' });
  } catch (error) {
    console.error('Error removing saved destination:', error);
    return res.status(500).json({ error: 'Server error removing saved destination.' });
  }
});

module.exports = router;
