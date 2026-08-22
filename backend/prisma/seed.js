
import 'dotenv/config';
import prisma from '../src/lib/prisma.js'; // Use our customized Prisma instance

// Use native fetch if available
const nodeFetch = globalThis.fetch || fetch;

const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;
const DELAY_MS = 350; // Delay to prevent rate limiting (Unsplash standard is 50 requests/hour for demo keys, but we just want to avoid concurrent spikes)

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getImageUrl(query) {
  try {
    if (!UNSPLASH_ACCESS_KEY) {
      throw new Error('No Unsplash API key');
    }

    const response = await nodeFetch(`https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&client_id=${UNSPLASH_ACCESS_KEY}`);
    
    if (!response.ok) {
      throw new Error(`Unsplash API error: ${response.status}`);
    }

    const data = await response.json();
    return data.urls.regular;
  } catch (error) {
    console.log(`  [Fallback Image] ${query} - ${error.message}`);
    // Fallback to picsum
    return `https://picsum.photos/seed/${encodeURIComponent(query)}/400/300`;
  }
}

const citiesData = [
  { name: 'Tokyo', country: 'Japan', region: 'Asia', costIndex: 85, popularity: 99, query: 'Tokyo cityscape' },
  { name: 'Paris', country: 'France', region: 'Europe', costIndex: 90, popularity: 98, query: 'Paris Eiffel Tower' },
  { name: 'New York', country: 'USA', region: 'North America', costIndex: 100, popularity: 100, query: 'New York skyline' },
  { name: 'Bali', country: 'Indonesia', region: 'Asia', costIndex: 40, popularity: 95, query: 'Bali rice terraces' },
  { name: 'Rome', country: 'Italy', region: 'Europe', costIndex: 80, popularity: 92, query: 'Rome Colosseum' },
  { name: 'Barcelona', country: 'Spain', region: 'Europe', costIndex: 75, popularity: 90, query: 'Barcelona Sagrada Familia' },
  { name: 'Dubai', country: 'UAE', region: 'Middle East', costIndex: 95, popularity: 88, query: 'Dubai Burj Khalifa' },
  { name: 'Bangkok', country: 'Thailand', region: 'Asia', costIndex: 45, popularity: 93, query: 'Bangkok street food' },
  { name: 'London', country: 'UK', region: 'Europe', costIndex: 98, popularity: 96, query: 'London Big Ben' },
  { name: 'Sydney', country: 'Australia', region: 'Oceania', costIndex: 92, popularity: 89, query: 'Sydney Opera House' },
];

const activityTemplates = {
  Tokyo: [
    { name: 'Tsukiji Fish Market Tour', category: 'FOOD', estimatedCost: 50, durationMin: 180, query: 'sushi market tokyo' },
    { name: 'Meiji Shrine Visit', category: 'CULTURE', estimatedCost: 0, durationMin: 120, query: 'meiji shrine' },
    { name: 'Akihabara Gaming Arcade', category: 'ADVENTURE', estimatedCost: 30, durationMin: 240, query: 'akihabara neon' },
  ],
  Paris: [
    { name: 'Louvre Museum Entry', category: 'CULTURE', estimatedCost: 20, durationMin: 240, query: 'louvre museum' },
    { name: 'Seine River Cruise', category: 'SIGHTSEEING', estimatedCost: 25, durationMin: 90, query: 'seine river paris' },
    { name: 'Wine Tasting in Montmartre', category: 'FOOD', estimatedCost: 60, durationMin: 150, query: 'french wine tasting' },
  ],
  'New York': [
    { name: 'Statue of Liberty Ferry', category: 'SIGHTSEEING', estimatedCost: 24, durationMin: 200, query: 'statue of liberty' },
    { name: 'Broadway Show', category: 'CULTURE', estimatedCost: 150, durationMin: 180, query: 'broadway theater' },
    { name: 'Helicopter Tour', category: 'ADVENTURE', estimatedCost: 250, durationMin: 30, query: 'new york helicopter' },
  ],
  Bali: [
    { name: 'Ubud Monkey Forest', category: 'SIGHTSEEING', estimatedCost: 5, durationMin: 120, query: 'ubud monkey forest' },
    { name: 'Surfing Lesson in Kuta', category: 'ADVENTURE', estimatedCost: 35, durationMin: 150, query: 'bali surfing' },
    { name: 'Traditional Balinese Cooking Class', category: 'FOOD', estimatedCost: 40, durationMin: 240, query: 'balinese cooking' },
  ],
  Rome: [
    { name: 'Vatican Museums & Sistine Chapel', category: 'CULTURE', estimatedCost: 35, durationMin: 240, query: 'vatican museum' },
    { name: 'Pasta Making Class', category: 'FOOD', estimatedCost: 65, durationMin: 180, query: 'making pasta' },
    { name: 'Catacombs Night Tour', category: 'ADVENTURE', estimatedCost: 45, durationMin: 120, query: 'rome catacombs' },
  ],
  Barcelona: [
    { name: 'Park Güell Tour', category: 'SIGHTSEEING', estimatedCost: 15, durationMin: 120, query: 'park guell' },
    { name: 'Tapas Crawl in Gothic Quarter', category: 'FOOD', estimatedCost: 75, durationMin: 200, query: 'tapas barcelona' },
    { name: 'Flamenco Show', category: 'CULTURE', estimatedCost: 40, durationMin: 90, query: 'flamenco dance' },
  ],
  Dubai: [
    { name: 'Desert Safari & BBQ', category: 'ADVENTURE', estimatedCost: 80, durationMin: 360, query: 'dubai desert safari' },
    { name: 'Burj Khalifa Observation Deck', category: 'SIGHTSEEING', estimatedCost: 50, durationMin: 120, query: 'burj khalifa view' },
    { name: 'Luxury Dhow Cruise Dinner', category: 'FOOD', estimatedCost: 100, durationMin: 180, query: 'dubai dhow cruise' },
  ],
  Bangkok: [
    { name: 'Grand Palace Tour', category: 'CULTURE', estimatedCost: 15, durationMin: 180, query: 'grand palace bangkok' },
    { name: 'Chao Phraya River Boat', category: 'SIGHTSEEING', estimatedCost: 10, durationMin: 60, query: 'chao phraya river' },
    { name: 'Street Food Night Tour by Tuk Tuk', category: 'FOOD', estimatedCost: 45, durationMin: 240, query: 'bangkok street food tuk tuk' },
  ],
  London: [
    { name: 'Tower of London', category: 'CULTURE', estimatedCost: 35, durationMin: 180, query: 'tower of london' },
    { name: 'Afternoon Tea at The Ritz', category: 'FOOD', estimatedCost: 90, durationMin: 120, query: 'london afternoon tea' },
    { name: 'London Eye Flight', category: 'SIGHTSEEING', estimatedCost: 40, durationMin: 45, query: 'london eye' },
  ],
  Sydney: [
    { name: 'Sydney Harbour Bridge Climb', category: 'ADVENTURE', estimatedCost: 200, durationMin: 210, query: 'sydney harbour bridge climb' },
    { name: 'Opera House Backstage Tour', category: 'CULTURE', estimatedCost: 45, durationMin: 120, query: 'sydney opera house tour' },
    { name: 'Bondi Beach Surf & Lunch', category: 'SIGHTSEEING', estimatedCost: 60, durationMin: 300, query: 'bondi beach' },
  ],
};

async function main() {
  console.log('Starting database seed...');

  for (const cityInfo of citiesData) {
    console.log(`\nProcessing city: ${cityInfo.name}...`);
    
    // 1. Get City Image
    const cityImageUrl = await getImageUrl(cityInfo.query);
    await sleep(DELAY_MS);

    // 2. Insert City
    const city = await prisma.city.create({
      data: {
        name: cityInfo.name,
        country: cityInfo.country,
        region: cityInfo.region,
        costIndex: cityInfo.costIndex,
        popularity: cityInfo.popularity,
        imageUrl: cityImageUrl,
      },
    });
    console.log(`  ✓ Inserted City: ${city.name} (ID: ${city.id})`);

    // 3. Insert Activities for City
    const activities = activityTemplates[cityInfo.name] || [];
    for (const actInfo of activities) {
      const actImageUrl = await getImageUrl(actInfo.query);
      await sleep(DELAY_MS);

      await prisma.activity.create({
        data: {
          cityId: city.id,
          name: actInfo.name,
          category: actInfo.category,
          estimatedCost: actInfo.estimatedCost,
          durationMin: actInfo.durationMin,
          imageUrl: actImageUrl,
        },
      });
      console.log(`    ✓ Inserted Activity: ${actInfo.name}`);
    }
  }

  console.log('\nSeeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
