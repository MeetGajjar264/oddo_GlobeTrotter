const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, '../../globetrotter.db');

// Ensure db directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Promisified helper methods
const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

// Initialize schema
const initSchema = async () => {
  // Enable foreign keys
  await dbRun('PRAGMA foreign_keys = ON;');

  // Users Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      phone TEXT,
      city TEXT,
      country TEXT,
      avatar_url TEXT,
      bio TEXT,
      role TEXT DEFAULT 'user',
      language_preference TEXT DEFAULT 'en',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Cities Master Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS cities (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      country TEXT NOT NULL,
      region TEXT NOT NULL,
      description TEXT,
      cost_index REAL DEFAULT 3.0,
      popularity_score INTEGER DEFAULT 80,
      latitude REAL,
      longitude REAL,
      image_url TEXT,
      currency TEXT DEFAULT 'USD',
      daily_budget_estimate REAL DEFAULT 150.0
    );
  `);

  // Activities Catalog Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS activities_catalog (
      id TEXT PRIMARY KEY,
      city_id TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      estimated_cost REAL DEFAULT 0.0,
      duration_minutes INTEGER DEFAULT 120,
      rating REAL DEFAULT 4.5,
      image_url TEXT,
      highlights TEXT,
      FOREIGN KEY (city_id) REFERENCES cities (id) ON DELETE CASCADE
    );
  `);

  // Trips Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS trips (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      total_budget REAL DEFAULT 1000.0,
      cover_image TEXT,
      status TEXT DEFAULT 'upcoming', -- 'ongoing', 'upcoming', 'completed'
      is_public INTEGER DEFAULT 0,
      share_token TEXT UNIQUE,
      views_count INTEGER DEFAULT 0,
      copies_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    );
  `);

  // Trip Stops Table (Multi-city sequence)
  await dbRun(`
    CREATE TABLE IF NOT EXISTS trip_stops (
      id TEXT PRIMARY KEY,
      trip_id TEXT NOT NULL,
      city_id TEXT NOT NULL,
      stop_order INTEGER NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      allocated_budget REAL DEFAULT 500.0,
      accommodation_name TEXT,
      accommodation_cost REAL DEFAULT 0.0,
      transport_mode TEXT DEFAULT 'Flight',
      transport_cost REAL DEFAULT 0.0,
      notes TEXT,
      FOREIGN KEY (trip_id) REFERENCES trips (id) ON DELETE CASCADE,
      FOREIGN KEY (city_id) REFERENCES cities (id) ON DELETE RESTRICT
    );
  `);

  // Trip Scheduled Activities Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS trip_activities (
      id TEXT PRIMARY KEY,
      stop_id TEXT NOT NULL,
      catalog_activity_id TEXT,
      custom_title TEXT NOT NULL,
      category TEXT DEFAULT 'Sightseeing',
      scheduled_date DATE,
      time_slot TEXT DEFAULT '10:00 AM',
      cost REAL DEFAULT 0.0,
      duration_minutes INTEGER DEFAULT 120,
      location_name TEXT,
      notes TEXT,
      is_completed INTEGER DEFAULT 0,
      FOREIGN KEY (stop_id) REFERENCES trip_stops (id) ON DELETE CASCADE,
      FOREIGN KEY (catalog_activity_id) REFERENCES activities_catalog (id) ON DELETE SET NULL
    );
  `);

  // Expenses & Budget Tracking Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      trip_id TEXT NOT NULL,
      stop_id TEXT,
      category TEXT NOT NULL, -- 'Transport', 'Stay', 'Activities', 'Meals', 'Shopping', 'Other'
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      expense_date DATE NOT NULL,
      FOREIGN KEY (trip_id) REFERENCES trips (id) ON DELETE CASCADE,
      FOREIGN KEY (stop_id) REFERENCES trip_stops (id) ON DELETE SET NULL
    );
  `);

  // Saved / Wishlist Destinations Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS saved_destinations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      city_id TEXT NOT NULL,
      saved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      notes TEXT,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (city_id) REFERENCES cities (id) ON DELETE CASCADE,
      UNIQUE(user_id, city_id)
    );
  `);

  console.log('Database tables verified and ready.');
};

module.exports = {
  db,
  dbGet,
  dbAll,
  dbRun,
  initSchema,
};
