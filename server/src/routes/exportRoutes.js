const express = require('express');
const router = express.Router();
const { dbGet, dbAll } = require('../db/database');
const { optionalAuth } = require('../middleware/auth');

// GET /api/export/trips/:id/json
router.get('/trips/:id/json', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const trip = await dbGet('SELECT * FROM trips WHERE id = ?', [id]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found.' });
    }

    const stops = await dbAll(`
      SELECT s.*, c.name as city_name, c.country as city_country, c.latitude, c.longitude
      FROM trip_stops s
      JOIN cities c ON s.city_id = c.id
      WHERE s.trip_id = ?
      ORDER BY s.stop_order ASC
    `, [id]);

    for (const stop of stops) {
      stop.activities = await dbAll('SELECT * FROM trip_activities WHERE stop_id = ? ORDER BY scheduled_date, time_slot', [stop.id]);
    }

    const expenses = await dbAll('SELECT * FROM expenses WHERE trip_id = ?', [id]);

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${trip.title.replace(/[^a-zA-Z0-9_-]/g, '_')}_itinerary.json"`);
    return res.send(JSON.stringify({ trip, stops, expenses, exportedAt: new Date().toISOString() }, null, 2));
  } catch (error) {
    console.error('JSON export error:', error);
    return res.status(500).json({ error: 'Failed to export trip as JSON.' });
  }
});

// GET /api/export/trips/:id/ical
router.get('/trips/:id/ical', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const trip = await dbGet('SELECT * FROM trips WHERE id = ?', [id]);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found.' });
    }

    const stops = await dbAll(`
      SELECT s.*, c.name as city_name, c.country as city_country
      FROM trip_stops s
      JOIN cities c ON s.city_id = c.id
      WHERE s.trip_id = ?
      ORDER BY s.stop_order ASC
    `, [id]);

    let icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//GlobeTrotter//MultiCity Travel Planner//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];

    const formatDateForIcs = (dateStr, timeStr = '09:00 AM') => {
      const cleanDate = dateStr.replace(/-/g, '');
      return `${cleanDate}T090000Z`;
    };

    for (const stop of stops) {
      // Add stop event
      icsContent.push('BEGIN:VEVENT');
      icsContent.push(`UID:stop-${stop.id}@globetrotter.app`);
      icsContent.push(`SUMMARY:Travel to ${stop.city_name}, ${stop.city_country}`);
      icsContent.push(`DESCRIPTION:${trip.title} - Stop in ${stop.city_name}. Stay: ${stop.accommodation_name || 'TBD'}`);
      icsContent.push(`LOCATION:${stop.city_name}, ${stop.city_country}`);
      icsContent.push(`DTSTART:${formatDateForIcs(stop.start_date)}`);
      icsContent.push(`DTEND:${formatDateForIcs(stop.end_date)}`);
      icsContent.push('STATUS:CONFIRMED');
      icsContent.push('END:VEVENT');

      const activities = await dbAll('SELECT * FROM trip_activities WHERE stop_id = ?', [stop.id]);
      for (const act of activities) {
        icsContent.push('BEGIN:VEVENT');
        icsContent.push(`UID:act-${act.id}@globetrotter.app`);
        icsContent.push(`SUMMARY:${act.custom_title} (${act.category})`);
        icsContent.push(`DESCRIPTION:Scheduled in ${stop.city_name}. Notes: ${act.notes || 'None'}`);
        icsContent.push(`LOCATION:${act.location_name || stop.city_name}`);
        icsContent.push(`DTSTART:${formatDateForIcs(act.scheduled_date || stop.start_date)}`);
        icsContent.push(`DTEND:${formatDateForIcs(act.scheduled_date || stop.start_date)}`);
        icsContent.push('STATUS:CONFIRMED');
        icsContent.push('END:VEVENT');
      }
    }

    icsContent.push('END:VCALENDAR');

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${trip.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.ics"`);
    return res.send(icsContent.join('\r\n'));
  } catch (error) {
    console.error('iCal export error:', error);
    return res.status(500).json({ error: 'Failed to export trip as iCal.' });
  }
});

module.exports = router;
