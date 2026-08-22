const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { dbGet, dbRun, dbAll } = require('./database');

const seedDatabase = async () => {
  try {
    const userCount = await dbGet('SELECT COUNT(*) as count FROM users');
    if (userCount && userCount.count > 0) {
      console.log('Database already populated. Skipping initial seed.');
      return;
    }

    console.log('Seeding GlobeTrotter database with rich initial datasets...');

    const salt = await bcrypt.genSalt(10);
    const adminPasswordHash = await bcrypt.hash('admin123', salt);
    const travelerPasswordHash = await bcrypt.hash('travel123', salt);

    const adminId = 'usr_admin_001';
    const travelerId = 'usr_traveler_001';

    // 1. Seed Users
    await dbRun(`
      INSERT INTO users (id, email, password_hash, first_name, last_name, phone, city, country, avatar_url, bio, role, language_preference)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      adminId,
      'admin@globetrotter.com',
      adminPasswordHash,
      'Alex',
      'Vance',
      '+1-555-0199',
      'New York',
      'United States',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      'GlobeTrotter Platform Administrator and avid mountaineer.',
      'admin',
      'en'
    ]);

    await dbRun(`
      INSERT INTO users (id, email, password_hash, first_name, last_name, phone, city, country, avatar_url, bio, role, language_preference)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      travelerId,
      'traveler@globetrotter.com',
      travelerPasswordHash,
      'Sarah',
      'Jenkins',
      '+1-555-4821',
      'San Francisco',
      'United States',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      'Passionate globe trekker, foodie & travel photographer seeking hidden gems across Europe and Asia.',
      'user',
      'en'
    ]);

    // 2. Seed Cities
    const cities = [
      {
        id: 'city_paris',
        name: 'Paris',
        country: 'France',
        region: 'Europe',
        description: 'The City of Light famed for romantic boulevards, iconic art, haute cuisine, and timeless architecture.',
        cost_index: 4.2,
        popularity_score: 98,
        latitude: 48.8566,
        longitude: 2.3522,
        image_url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80',
        currency: 'EUR',
        daily_budget_estimate: 210.0
      },
      {
        id: 'city_tokyo',
        name: 'Tokyo',
        country: 'Japan',
        region: 'Asia',
        description: 'A dazzling juxtaposition of futuristic neon skyscrapers and tranquil historic temples.',
        cost_index: 3.9,
        popularity_score: 99,
        latitude: 35.6762,
        longitude: 139.6503,
        image_url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&auto=format&fit=crop&q=80',
        currency: 'JPY',
        daily_budget_estimate: 180.0
      },
      {
        id: 'city_rome',
        name: 'Rome',
        country: 'Italy',
        region: 'Europe',
        description: 'The Eternal City with thousands of years of art, ancient Roman monuments, and world-class pasta.',
        cost_index: 3.5,
        popularity_score: 95,
        latitude: 41.9028,
        longitude: 12.4964,
        image_url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&auto=format&fit=crop&q=80',
        currency: 'EUR',
        daily_budget_estimate: 175.0
      },
      {
        id: 'city_barcelona',
        name: 'Barcelona',
        country: 'Spain',
        region: 'Europe',
        description: 'Mediterranean city celebrated for Gaudí masterpieces, sun-drenched beaches, and vibrant tapas culture.',
        cost_index: 3.3,
        popularity_score: 94,
        latitude: 41.3879,
        longitude: 2.1699,
        image_url: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&auto=format&fit=crop&q=80',
        currency: 'EUR',
        daily_budget_estimate: 160.0
      },
      {
        id: 'city_kyoto',
        name: 'Kyoto',
        country: 'Japan',
        region: 'Asia',
        description: 'Japan’s cultural heart featuring serene Zen gardens, bamboo groves, geisha districts, and 1,000+ temples.',
        cost_index: 3.4,
        popularity_score: 92,
        latitude: 35.0116,
        longitude: 135.7681,
        image_url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&auto=format&fit=crop&q=80',
        currency: 'JPY',
        daily_budget_estimate: 155.0
      },
      {
        id: 'city_bali',
        name: 'Bali (Ubud & Seminyak)',
        country: 'Indonesia',
        region: 'Asia',
        description: 'Tropical paradise of emerald rice terraces, cliffside ocean temples, yoga sanctuaries, and surf breaks.',
        cost_index: 2.1,
        popularity_score: 96,
        latitude: -8.4095,
        longitude: 115.1889,
        image_url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&auto=format&fit=crop&q=80',
        currency: 'IDR',
        daily_budget_estimate: 75.0
      },
      {
        id: 'city_newyork',
        name: 'New York City',
        country: 'United States',
        region: 'North America',
        description: 'The vibrant epicenter of theater, world-class dining, skyline views, and non-stop cosmopolitan energy.',
        cost_index: 4.8,
        popularity_score: 97,
        latitude: 40.7128,
        longitude: -74.0060,
        image_url: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&auto=format&fit=crop&q=80',
        currency: 'USD',
        daily_budget_estimate: 290.0
      },
      {
        id: 'city_london',
        name: 'London',
        country: 'United Kingdom',
        region: 'Europe',
        description: 'Historic and cosmopolitan capital with royal palaces, West End theaters, and free world-class museums.',
        cost_index: 4.4,
        popularity_score: 96,
        latitude: 51.5074,
        longitude: -0.1278,
        image_url: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop&q=80',
        currency: 'GBP',
        daily_budget_estimate: 240.0
      },
      {
        id: 'city_cairo',
        name: 'Cairo',
        country: 'Egypt',
        region: 'Africa',
        description: 'Sprawling ancient metropolis gateway to the Great Pyramids of Giza, historic Nile cruises, and bustling souks.',
        cost_index: 1.8,
        popularity_score: 89,
        latitude: 30.0444,
        longitude: 31.2357,
        image_url: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?w=800&auto=format&fit=crop&q=80',
        currency: 'EGP',
        daily_budget_estimate: 60.0
      },
      {
        id: 'city_sydney',
        name: 'Sydney',
        country: 'Australia',
        region: 'Oceania',
        description: 'Sun-drenched harbor jewel famous for the Opera House, Bondi Beach surf, and breathtaking coastal paths.',
        cost_index: 4.1,
        popularity_score: 91,
        latitude: -33.8688,
        longitude: 151.2093,
        image_url: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&auto=format&fit=crop&q=80',
        currency: 'AUD',
        daily_budget_estimate: 220.0
      },
      {
        id: 'city_dubai',
        name: 'Dubai',
        country: 'United Arab Emirates',
        region: 'Middle East',
        description: 'Ultra-modern desert oasis featuring architectural marvels, luxury shopping, desert dunes, and golden beaches.',
        cost_index: 4.3,
        popularity_score: 93,
        latitude: 25.2048,
        longitude: 55.2708,
        image_url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&auto=format&fit=crop&q=80',
        currency: 'AED',
        daily_budget_estimate: 230.0
      },
      {
        id: 'city_reykjavik',
        name: 'Reykjavik',
        country: 'Iceland',
        region: 'Europe',
        description: 'Gateway to dramatic volcanic landscapes, geothermal hot springs, cascading waterfalls, and Northern Lights.',
        cost_index: 4.6,
        popularity_score: 88,
        latitude: 64.1466,
        longitude: -21.9426,
        image_url: 'https://images.unsplash.com/photo-1529963183134-61a90db47eaf?w=800&auto=format&fit=crop&q=80',
        currency: 'ISK',
        daily_budget_estimate: 250.0
      },
      {
        id: 'city_bangkok',
        name: 'Bangkok',
        country: 'Thailand',
        region: 'Asia',
        description: 'Vibrant street life, ornate golden shrines, floating markets, and famous culinary night stalls.',
        cost_index: 2.2,
        popularity_score: 95,
        latitude: 13.7563,
        longitude: 100.5018,
        image_url: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=800&auto=format&fit=crop&q=80',
        currency: 'THB',
        daily_budget_estimate: 70.0
      },
      {
        id: 'city_amsterdam',
        name: 'Amsterdam',
        country: 'Netherlands',
        region: 'Europe',
        description: 'Charming canal-woven capital with bicycle-lined bridges, historic gabled houses, and Van Gogh artworks.',
        cost_index: 3.8,
        popularity_score: 92,
        latitude: 52.3676,
        longitude: 4.9041,
        image_url: 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=800&auto=format&fit=crop&q=80',
        currency: 'EUR',
        daily_budget_estimate: 190.0
      },
      {
        id: 'city_singapore',
        name: 'Singapore',
        country: 'Singapore',
        region: 'Asia',
        description: 'Garden city-state renowned for Gardens by the Bay supertrees, Michelin street food hawkers, and spotless streets.',
        cost_index: 4.2,
        popularity_score: 93,
        latitude: 1.3521,
        longitude: 103.8198,
        image_url: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&auto=format&fit=crop&q=80',
        currency: 'SGD',
        daily_budget_estimate: 215.0
      },
      {
        id: 'city_capetown',
        name: 'Cape Town',
        country: 'South Africa',
        region: 'Africa',
        description: 'Spectacular coastal city framed by Table Mountain, penguin beaches, and lush winelands.',
        cost_index: 2.6,
        popularity_score: 87,
        latitude: -33.9249,
        longitude: 18.4241,
        image_url: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=800&auto=format&fit=crop&q=80',
        currency: 'ZAR',
        daily_budget_estimate: 105.0
      }
    ];

    for (const city of cities) {
      await dbRun(`
        INSERT INTO cities (id, name, country, region, description, cost_index, popularity_score, latitude, longitude, image_url, currency, daily_budget_estimate)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        city.id, city.name, city.country, city.region, city.description,
        city.cost_index, city.popularity_score, city.latitude, city.longitude,
        city.image_url, city.currency, city.daily_budget_estimate
      ]);
    }

    // 3. Seed Curated Activities Catalog
    const activities = [
      // Paris Activities
      {
        id: 'act_paris_1',
        city_id: 'city_paris',
        title: 'Eiffel Tower Summit & Champagne Toast',
        category: 'Sightseeing',
        description: 'Ascend to the 3rd tier of Paris’ iconic iron lady with breathtaking 360-degree panorama of the capital.',
        estimated_cost: 45.0,
        duration_minutes: 150,
        rating: 4.8,
        image_url: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=600&auto=format&fit=crop&q=80',
        highlights: 'Skip-the-line elevator, summit access, panoramic view'
      },
      {
        id: 'act_paris_2',
        city_id: 'city_paris',
        title: 'Louvre Museum Masterpieces Guided Tour',
        category: 'Culture',
        description: 'Explore the world’s largest art museum including Mona Lisa, Venus de Milo, and Winged Victory.',
        estimated_cost: 65.0,
        duration_minutes: 180,
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1565099824688-e93eb20fe622?w=600&auto=format&fit=crop&q=80',
        highlights: 'Expert art historian, priority entry, top 20 highlights'
      },
      {
        id: 'act_paris_3',
        city_id: 'city_paris',
        title: 'Montmartre Artisanal Bakery & Patisserie Walk',
        category: 'Food & Dining',
        description: 'Taste buttery croissants, artisanal macarons, fresh baguettes, and French cheeses in historic Montmartre.',
        estimated_cost: 55.0,
        duration_minutes: 120,
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
        highlights: '6 tastings, secret alleys, Sacre-Coeur views'
      },
      {
        id: 'act_paris_4',
        city_id: 'city_paris',
        title: 'Seine Sunset Cruise with Live Acoustic Music',
        category: 'Relaxation',
        description: 'Glide past Notre-Dame, Musée d’Orsay, and illuminated bridges while enjoying chilled wine.',
        estimated_cost: 35.0,
        duration_minutes: 90,
        rating: 4.7,
        image_url: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=600&auto=format&fit=crop&q=80',
        highlights: 'Sunset views, open-air deck, audio guide'
      },

      // Tokyo Activities
      {
        id: 'act_tokyo_1',
        city_id: 'city_tokyo',
        title: 'Shibuya Sky 360° Rooftop Observation Experience',
        category: 'Sightseeing',
        description: 'Stand high above Shibuya Crossing on the glass Sky Stage with spectacular views of Mt. Fuji.',
        estimated_cost: 22.0,
        duration_minutes: 90,
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=600&auto=format&fit=crop&q=80',
        highlights: 'Open-air observation deck, interactive lights, Shibuya crossing view'
      },
      {
        id: 'act_tokyo_2',
        city_id: 'city_tokyo',
        title: 'Tsukiji Outer Market Culinary & Sashimi Tour',
        category: 'Food & Dining',
        description: 'Sample melt-in-your-mouth wagyu beef skewers, tamagoyaki omelets, fresh uni, and premium matcha.',
        estimated_cost: 60.0,
        duration_minutes: 150,
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&auto=format&fit=crop&q=80',
        highlights: '8 authentic food tastings, green tea pairing'
      },
      {
        id: 'act_tokyo_3',
        city_id: 'city_tokyo',
        title: 'TeamLab Planets Immersive Digital Art Museum',
        category: 'Culture',
        description: 'Walk through water and become one with infinite floating flower gardens in this mind-bending art world.',
        estimated_cost: 38.0,
        duration_minutes: 120,
        rating: 4.8,
        image_url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=600&auto=format&fit=crop&q=80',
        highlights: 'Barefoot immersive rooms, crystal universe'
      },
      {
        id: 'act_tokyo_4',
        city_id: 'city_tokyo',
        title: 'Akihabara Gaming, Anime & Retro Tech Walk',
        category: 'Adventure',
        description: 'Discover hidden retro arcade gems, multi-floor manga hubs, and collector figurine shops.',
        estimated_cost: 25.0,
        duration_minutes: 120,
        rating: 4.6,
        image_url: 'https://images.unsplash.com/photo-1557409518-691ebcd96038?w=600&auto=format&fit=crop&q=80',
        highlights: 'Arcade tokens, collector guide, maid cafe experience'
      },

      // Rome Activities
      {
        id: 'act_rome_1',
        city_id: 'city_rome',
        title: 'Colosseum Underground, Arena Floor & Roman Forum',
        category: 'Sightseeing',
        description: 'Walk in gladiators’ footsteps into the subterranean staging tunnels and panoramic upper tiers.',
        estimated_cost: 70.0,
        duration_minutes: 180,
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&auto=format&fit=crop&q=80',
        highlights: 'Gladiator gate access, underground chambers, Palatine Hill'
      },
      {
        id: 'act_rome_2',
        city_id: 'city_rome',
        title: 'Trastevere Handmade Pasta & Tiramisu Masterclass',
        category: 'Food & Dining',
        description: 'Learn authentic fettuccine and ravioli crafting from an Italian chef with unlimited local Chianti.',
        estimated_cost: 68.0,
        duration_minutes: 150,
        rating: 5.0,
        image_url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=600&auto=format&fit=crop&q=80',
        highlights: 'Hands-on cooking, 3-course dinner, wine pairing'
      },
      {
        id: 'act_rome_3',
        city_id: 'city_rome',
        title: 'Vatican Museums & Sistine Chapel Early VIP Access',
        category: 'Culture',
        description: 'Marvel at Michelangelo’s ceiling frescoes before the general public crowds enter.',
        estimated_cost: 75.0,
        duration_minutes: 180,
        rating: 4.8,
        image_url: 'https://images.unsplash.com/photo-1543429776-2782fc8e1acd?w=600&auto=format&fit=crop&q=80',
        highlights: 'Early morning access, St. Peter’s Basilica shortcut'
      },

      // Barcelona Activities
      {
        id: 'act_bcn_1',
        city_id: 'city_barcelona',
        title: 'Sagrada Familia Tower Access & Architecture Tour',
        category: 'Culture',
        description: 'Discover Antoni Gaudí’s uncompleted masterpiece with audio guide and Nativity Tower climb.',
        estimated_cost: 40.0,
        duration_minutes: 120,
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600&auto=format&fit=crop&q=80',
        highlights: 'Fast-track entry, stained glass light show, tower elevator'
      },
      {
        id: 'act_bcn_2',
        city_id: 'city_barcelona',
        title: 'Gothic Quarter Evening Tapas & Wine Crawl',
        category: 'Food & Dining',
        description: 'Stroll cobblestone alleys stopping at 4 historic bodegas for jamón ibérico, patatas bravas, and vermouth.',
        estimated_cost: 58.0,
        duration_minutes: 180,
        rating: 4.8,
        image_url: 'https://images.unsplash.com/photo-1515443961218-a51367888e4b?w=600&auto=format&fit=crop&q=80',
        highlights: '4 tapas taverns, local drinks, Roman wall history'
      },
      {
        id: 'act_bcn_3',
        city_id: 'city_barcelona',
        title: 'Park Güell Mosaic Sculptures Guided Morning Tour',
        category: 'Sightseeing',
        description: 'Explore the gingerbread gatehouses, Greek Theater, and iconic colorful salamander fountain.',
        estimated_cost: 25.0,
        duration_minutes: 90,
        rating: 4.7,
        image_url: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=600&auto=format&fit=crop&q=80',
        highlights: 'Monumental zone access, panoramic city views'
      },

      // Kyoto Activities
      {
        id: 'act_kyo_1',
        city_id: 'city_kyoto',
        title: 'Fushimi Inari 10,000 Vermillion Torii Gates Sunrise Hike',
        category: 'Adventure',
        description: 'Trek the forested mountain paths through mystical crimson arches in the tranquil early morning light.',
        estimated_cost: 15.0,
        duration_minutes: 150,
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&auto=format&fit=crop&q=80',
        highlights: 'Crowd-free sunrise, fox shrine lore, scenic mountain lookout'
      },
      {
        id: 'act_kyo_2',
        city_id: 'city_kyoto',
        title: 'Authentic Matcha Tea Ceremony in Historic Machiya',
        category: 'Culture',
        description: 'Dress in traditional yukata and learn the meditative philosophy of Japanese green tea preparation.',
        estimated_cost: 45.0,
        duration_minutes: 90,
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80',
        highlights: 'Master tea practitioner, seasonal wagashi sweets'
      },

      // Bali Activities
      {
        id: 'act_bali_1',
        city_id: 'city_bali',
        title: 'Ubud Sacred Monkey Forest & Tegalalang Rice Terraces',
        category: 'Sightseeing',
        description: 'Walk beneath canopy banyan trees with playful macaques and swing over cascading emerald paddies.',
        estimated_cost: 30.0,
        duration_minutes: 240,
        rating: 4.8,
        image_url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&auto=format&fit=crop&q=80',
        highlights: 'Jungle swing, ancient temple, rice terrace walk'
      },
      {
        id: 'act_bali_2',
        city_id: 'city_bali',
        title: 'Uluwatu Sunset Cliff Temple & Fire Kecak Dance',
        category: 'Culture',
        description: 'Witness dramatic ocean cliff sunsets accompanied by hypnotic traditional choir chanting.',
        estimated_cost: 35.0,
        duration_minutes: 180,
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=600&auto=format&fit=crop&q=80',
        highlights: 'Sunset amphitheater, Ramayana dance story, cliff views'
      },
      {
        id: 'act_bali_3',
        city_id: 'city_bali',
        title: 'Mount Batur Sunrise Volcano Trek & Hot Springs',
        category: 'Adventure',
        description: 'Hike to the active volcanic caldera summit for sunrise breakfast followed by thermal hot spring soak.',
        estimated_cost: 50.0,
        duration_minutes: 360,
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
        highlights: 'Sunrise crater eggs, geothermal hot springs, flashlight hike'
      }
    ];

    for (const act of activities) {
      await dbRun(`
        INSERT INTO activities_catalog (id, city_id, title, category, description, estimated_cost, duration_minutes, rating, image_url, highlights)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        act.id, act.city_id, act.title, act.category, act.description,
        act.estimated_cost, act.duration_minutes, act.rating, act.image_url, act.highlights
      ]);
    }

    // 4. Seed Saved Destinations for Traveler
    await dbRun(`
      INSERT INTO saved_destinations (id, user_id, city_id, notes)
      VALUES (?, ?, ?, ?)
    `, ['save_1', travelerId, 'city_tokyo', 'Dream cherry blossom trip on the bucket list!']);

    await dbRun(`
      INSERT INTO saved_destinations (id, user_id, city_id, notes)
      VALUES (?, ?, ?, ?)
    `, ['save_2', travelerId, 'city_bali', 'Relaxing yoga retreat in Ubud and beach villas.']);

    // 5. Seed Pre-built Trips for User Sarah Jenkins
    // Trip 1: "European Grand Cultural Odyssey" (Paris -> Rome -> Barcelona) - Upcoming / Ongoing
    const trip1Id = 'trip_euro_001';
    await dbRun(`
      INSERT INTO trips (id, user_id, title, description, start_date, end_date, total_budget, cover_image, status, is_public, share_token, views_count, copies_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      trip1Id,
      travelerId,
      'European Grand Cultural Odyssey',
      'A breathtaking 10-day expedition through Europe’s most iconic art capitals, historic landmarks, and Michelin culinary treats.',
      '2026-09-10',
      '2026-09-20',
      3200.0,
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1000&auto=format&fit=crop&q=80',
      'upcoming',
      1,
      'euro-grand-odyssey-2026',
      142,
      18
    ]);

    // Stop 1: Paris
    const stop1Id = 'stop_euro_paris';
    await dbRun(`
      INSERT INTO trip_stops (id, trip_id, city_id, stop_order, start_date, end_date, allocated_budget, accommodation_name, accommodation_cost, transport_mode, transport_cost, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      stop1Id, trip1Id, 'city_paris', 1, '2026-09-10', '2026-09-13', 1200.0,
      'Hôtel Le Marais Boutique', 540.0, 'Flight (SFO -> CDG)', 450.0, 'Stay central near metro and cafes.'
    ]);

    // Scheduled Activities in Paris
    await dbRun(`
      INSERT INTO trip_activities (id, stop_id, catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'tact_p1', stop1Id, 'act_paris_1', 'Eiffel Tower Summit & Champagne Toast', 'Sightseeing', '2026-09-10', '03:00 PM', 45.0, 150, 'Champ de Mars, 5 Av. Anatole France', 'Sunset tickets pre-booked', 0
    ]);

    await dbRun(`
      INSERT INTO trip_activities (id, stop_id, catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'tact_p2', stop1Id, 'act_paris_2', 'Louvre Museum Masterpieces Guided Tour', 'Culture', '2026-09-11', '10:00 AM', 65.0, 180, 'Rue de Rivoli, 75001 Paris', 'Meet guide at Glass Pyramid entrance', 0
    ]);

    await dbRun(`
      INSERT INTO trip_activities (id, stop_id, catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'tact_p3', stop1Id, 'act_paris_3', 'Montmartre Artisanal Bakery & Patisserie Walk', 'Food & Dining', '2026-09-12', '11:00 AM', 55.0, 120, 'Place du Tertre', 'Bring camera for quaint cobblestones', 0
    ]);

    // Stop 2: Rome
    const stop2Id = 'stop_euro_rome';
    await dbRun(`
      INSERT INTO trip_stops (id, trip_id, city_id, stop_order, start_date, end_date, allocated_budget, accommodation_name, accommodation_cost, transport_mode, transport_cost, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      stop2Id, trip1Id, 'city_rome', 2, '2026-09-14', '2026-09-17', 1100.0,
      'Residenza Trastevere Charm', 420.0, 'Eurostar High Speed Train', 95.0, 'Walking distance to Roman Forum.'
    ]);

    await dbRun(`
      INSERT INTO trip_activities (id, stop_id, catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'tact_r1', stop2Id, 'act_rome_1', 'Colosseum Underground & Arena Floor', 'Sightseeing', '2026-09-14', '09:30 AM', 70.0, 180, 'Piazza del Colosseo', 'Check ID at security gates', 0
    ]);

    await dbRun(`
      INSERT INTO trip_activities (id, stop_id, catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'tact_r2', stop2Id, 'act_rome_2', 'Trastevere Handmade Pasta Masterclass', 'Food & Dining', '2026-09-15', '05:00 PM', 68.0, 150, 'Via della Lungaretta', 'Includes unlimited wine and limoncello', 0
    ]);

    // Stop 3: Barcelona
    const stop3Id = 'stop_euro_bcn';
    await dbRun(`
      INSERT INTO trip_stops (id, trip_id, city_id, stop_order, start_date, end_date, allocated_budget, accommodation_name, accommodation_cost, transport_mode, transport_cost, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      stop3Id, trip1Id, 'city_barcelona', 3, '2026-09-18', '2026-09-20', 900.0,
      'Hotel Arts Waterfront', 380.0, 'Vueling Flight (FCO -> BCN)', 80.0, 'Enjoy beachfront terrace.'
    ]);

    await dbRun(`
      INSERT INTO trip_activities (id, stop_id, catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'tact_b1', stop3Id, 'act_bcn_1', 'Sagrada Familia Tower Access', 'Culture', '2026-09-18', '11:00 AM', 40.0, 120, 'Carrer de Mallorca', 'Climb Nativity Facade towers', 0
    ]);

    await dbRun(`
      INSERT INTO trip_activities (id, stop_id, catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'tact_b2', stop3Id, 'act_bcn_2', 'Gothic Quarter Tapas Crawl', 'Food & Dining', '2026-09-19', '07:30 PM', 58.0, 180, 'Plaça Reial', 'Sample local cava and pintxos', 0
    ]);

    // Seed Expenses for Trip 1
    const expensesTrip1 = [
      { category: 'Transport', description: 'Flight Tickets SFO - Paris & Barcelona Return', amount: 820.0, date: '2026-09-10' },
      { category: 'Stay', description: 'Paris Hotel Le Marais (3 nights)', amount: 540.0, date: '2026-09-10' },
      { category: 'Activities', description: 'Eiffel Tower & Louvre Guided Tickets', amount: 110.0, date: '2026-09-11' },
      { category: 'Meals', description: 'Bistro Chez Janou French Dinner', amount: 95.0, date: '2026-09-11' },
      { category: 'Transport', description: 'High Speed Train to Rome', amount: 95.0, date: '2026-09-14' },
      { category: 'Stay', description: 'Rome Trastevere Residence (3 nights)', amount: 420.0, date: '2026-09-14' },
      { category: 'Activities', description: 'Colosseum VIP Pass & Pasta Class', amount: 138.0, date: '2026-09-15' },
      { category: 'Meals', description: 'Osteria Da Enzo Carbonara Feast', amount: 75.0, date: '2026-09-16' },
      { category: 'Stay', description: 'Barcelona Hotel Arts (2 nights)', amount: 380.0, date: '2026-09-18' },
      { category: 'Shopping', description: 'Handcrafted Souvenirs & Leather Goods', amount: 140.0, date: '2026-09-19' }
    ];

    for (const exp of expensesTrip1) {
      await dbRun(`
        INSERT INTO expenses (id, trip_id, category, description, amount, expense_date)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [uuidv4(), trip1Id, exp.category, exp.description, exp.amount, exp.date]);
    }

    // Trip 2: "Japan Cherry Blossom & Ancient Shrines" (Completed / Past)
    const trip2Id = 'trip_japan_002';
    await dbRun(`
      INSERT INTO trips (id, user_id, title, description, start_date, end_date, total_budget, cover_image, status, is_public, share_token, views_count, copies_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      trip2Id,
      travelerId,
      'Japan Cherry Blossom & Ancient Shrines',
      'An unforgettable journey across neon-lit Tokyo metropolis and serene Kyoto Zen temples during peak spring.',
      '2026-03-20',
      '2026-03-30',
      2800.0,
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1000&auto=format&fit=crop&q=80',
      'completed',
      1,
      'japan-cherry-blossom-2026',
      310,
      42
    ]);

    const stopJapan1 = 'stop_jp_tokyo';
    await dbRun(`
      INSERT INTO trip_stops (id, trip_id, city_id, stop_order, start_date, end_date, allocated_budget, accommodation_name, accommodation_cost, transport_mode, transport_cost, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      stopJapan1, trip2Id, 'city_tokyo', 1, '2026-03-20', '2026-03-25', 1500.0,
      'Shinjuku Granbell Hotel', 680.0, 'Flight (SFO -> HND)', 650.0, 'Central location near nightlife.'
    ]);

    const stopJapan2 = 'stop_jp_kyoto';
    await dbRun(`
      INSERT INTO trip_stops (id, trip_id, city_id, stop_order, start_date, end_date, allocated_budget, accommodation_name, accommodation_cost, transport_mode, transport_cost, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      stopJapan2, trip2Id, 'city_kyoto', 2, '2026-03-26', '2026-03-30', 1300.0,
      'Kyoto Ryokan Gion Sano', 520.0, 'Shinkansen Bullet Train', 120.0, 'Traditional tatami mat experience.'
    ]);

    // Trip 3: "Bali Tropical Wellness & Island Escape" (Ongoing)
    const trip3Id = 'trip_bali_003';
    await dbRun(`
      INSERT INTO trips (id, user_id, title, description, start_date, end_date, total_budget, cover_image, status, is_public, share_token, views_count, copies_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      trip3Id,
      travelerId,
      'Bali Tropical Wellness & Island Escape',
      'Holistic wellness, yoga retreats in Ubud, volcanic crater hikes, and turquoise ocean sunset cliffs in Uluwatu.',
      '2026-08-18',
      '2026-08-28',
      1800.0,
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1000&auto=format&fit=crop&q=80',
      'ongoing',
      1,
      'bali-wellness-escape-2026',
      88,
      9
    ]);

    const stopBali1 = 'stop_bali_ubud';
    await dbRun(`
      INSERT INTO trip_stops (id, trip_id, city_id, stop_order, start_date, end_date, allocated_budget, accommodation_name, accommodation_cost, transport_mode, transport_cost, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      stopBali1, trip3Id, 'city_bali', 1, '2026-08-18', '2026-08-28', 1800.0,
      'Maya Ubud Jungle Resort', 750.0, 'Scooter Rental & Private Driver', 90.0, 'Infinity pool overlooking petanu river.'
    ]);

    await dbRun(`
      INSERT INTO trip_activities (id, stop_id, catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'tact_bali_1', stopBali1, 'act_bali_1', 'Monkey Forest Sanctuary & Rice Terraces', 'Sightseeing', '2026-08-19', '10:00 AM', 30.0, 240, 'Jl. Monkey Forest, Ubud', 'Watch out for shiny glasses with monkeys', 1
    ]);

    await dbRun(`
      INSERT INTO trip_activities (id, stop_id, catalog_activity_id, custom_title, category, scheduled_date, time_slot, cost, duration_minutes, location_name, notes, is_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'tact_bali_2', stopBali1, 'act_bali_3', 'Mount Batur Sunrise Volcano Trek', 'Adventure', '2026-08-21', '03:30 AM', 50.0, 360, 'Kintamani Highlands', 'Early 3am pickup, amazing hot springs afterward', 1
    ]);

    console.log('Seeding completed successfully with rich datasets!');
  } catch (error) {
    console.error('Error during database seeding:', error);
  }
};

module.exports = { seedDatabase };
