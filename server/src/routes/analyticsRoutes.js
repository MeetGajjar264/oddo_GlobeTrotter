const express = require('express');
const router = express.Router();
const { dbGet, dbAll } = require('../db/database');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/auth');

// GET /api/admin/analytics - Platform Metrics & Insights
router.get('/analytics', optionalAuth, async (req, res) => {
  try {
    // 1. Overall platform numbers
    const userStats = await dbGet('SELECT COUNT(*) as total_users FROM users');
    const tripStats = await dbGet(`
      SELECT 
        COUNT(*) as total_trips,
        SUM(CASE WHEN is_public = 1 THEN 1 ELSE 0 END) as public_trips,
        SUM(views_count) as total_trip_views,
        SUM(copies_count) as total_trip_copies,
        COALESCE(SUM(total_budget), 0) as cumulative_budget_planned,
        COALESCE(AVG(total_budget), 0) as average_trip_budget
      FROM trips
    `);
    const activityStats = await dbGet('SELECT COUNT(*) as scheduled_activities FROM trip_activities');
    const expenseStats = await dbGet('SELECT COALESCE(SUM(amount), 0) as total_expenses_logged FROM expenses');

    // 2. Status distribution
    const statusDistribution = await dbAll(`
      SELECT status, COUNT(*) as count FROM trips GROUP BY status
    `);

    // 3. Top visited cities in itineraries
    const topCities = await dbAll(`
      SELECT c.id, c.name, c.country, c.region, c.image_url, COUNT(s.id) as visit_count
      FROM cities c
      JOIN trip_stops s ON c.id = s.city_id
      GROUP BY c.id
      ORDER BY visit_count DESC
      LIMIT 6
    `);

    // 4. Top scheduled activities
    const topActivities = await dbAll(`
      SELECT custom_title, category, COUNT(*) as booking_count, AVG(cost) as avg_cost
      FROM trip_activities
      GROUP BY custom_title
      ORDER BY booking_count DESC
      LIMIT 6
    `);

    // 5. Expense breakdown by category across the platform
    const expensesByCategory = await dbAll(`
      SELECT category, SUM(amount) as total_amount, COUNT(*) as transaction_count
      FROM expenses
      GROUP BY category
      ORDER BY total_amount DESC
    `);

    // 6. Recent users
    const recentUsers = await dbAll(`
      SELECT id, email, first_name, last_name, city, country, role, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT 8
    `);

    // 7. Recent platform activity / trips
    const recentTrips = await dbAll(`
      SELECT t.id, t.title, t.total_budget, t.status, t.is_public, t.created_at,
        u.first_name, u.last_name, u.email
      FROM trips t
      JOIN users u ON t.user_id = u.id
      ORDER BY t.created_at DESC
      LIMIT 8
    `);

    return res.json({
      summary: {
        totalUsers: userStats ? userStats.total_users : 0,
        totalTrips: tripStats ? tripStats.total_trips : 0,
        publicTrips: tripStats ? tripStats.public_trips : 0,
        totalTripViews: tripStats ? tripStats.total_trip_views : 0,
        totalTripCopies: tripStats ? tripStats.total_trip_copies : 0,
        cumulativeBudget: tripStats ? tripStats.cumulative_budget_planned : 0,
        avgBudget: tripStats ? tripStats.average_trip_budget : 0,
        scheduledActivities: activityStats ? activityStats.scheduled_activities : 0,
        totalExpensesLogged: expenseStats ? expenseStats.total_expenses_logged : 0
      },
      statusDistribution,
      topCities,
      topActivities,
      expensesByCategory,
      recentUsers,
      recentTrips
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return res.status(500).json({ error: 'Server error retrieving analytics data.' });
  }
});

module.exports = router;
