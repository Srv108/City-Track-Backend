/*
  Seed script for Bus Tracking Backend - LARGE DATA VERSION
  - Usage: set MONGO_URI in .env or rely on default MongoDB
  - Run: node scripts/seed-large.js
  - Generates large amounts of data for all schemas with proper schedules
*/

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const { User, Driver, BusStop, BusRoute, Bus, RouteFeedback } = require('../src/models');

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://srvbr009_db_user:VT44hl0VysoVi8S5@cluster0.ftiducn.mongodb.net/?appName=Cluster0';

async function connect() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('✓ Connected to MongoDB');
}

async function clearAll() {
  await Promise.all([
    User.deleteMany({}),
    Driver.deleteMany({}),
    Bus.deleteMany({}),
    BusRoute.deleteMany({}),
    BusStop.deleteMany({}),
    RouteFeedback.deleteMany({}),
  ]);
  console.log('✓ Cleared existing collections');
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateTimeSlots() {
  const slots = [];
  for (let hour = 6; hour < 23; hour++) {
    slots.push(`${String(hour).padStart(2, '0')}:00`);
    slots.push(`${String(hour).padStart(2, '0')}:30`);
  }
  return slots;
}

function getScheduleForRoute() {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const times = generateTimeSlots();
  const schedule = [];
  
  days.forEach(day => {
    // Random 4-8 departure times per day
    const numDepartures = randomInt(4, 8);
    const selectedTimes = [];
    for (let i = 0; i < numDepartures; i++) {
      selectedTimes.push(times[randomInt(0, times.length - 1)]);
    }
    // Sort times
    selectedTimes.sort();
    schedule.push({
      day: day,
      departureTime: [...new Set(selectedTimes)] // Remove duplicates
    });
  });
  
  return schedule;
}

async function seed() {
  try {
    await connect();
    await clearAll();

    const passwordHash = await bcrypt.hash('password123', 10);

    // Create 100 users
    console.log('\nCreating users...');
    const users = [];
    for (let i = 1; i <= 100; i++) {
      const phone = '9' + (100000000 + i).toString();
      const email = `user${i}@example.com`;
      const name = `User ${i}`;
      const u = await User.create({ name, phone, email, password: passwordHash });
      users.push(u);
      if (i % 25 === 0) console.log(`  - Created ${i} users`);
    }
    console.log(`✓ Created ${users.length} users total`);

    // Create 80 drivers
    console.log('\nCreating drivers...');
    const drivers = [];
    for (let i = 1; i <= 80; i++) {
      const phone = '8' + (100000000 + i).toString();
      const email = `driver${i}@example.com`;
      const name = `Driver ${i}`;
      const d = await Driver.create({ name, phone, email, password: passwordHash });
      drivers.push(d);
      if (i % 20 === 0) console.log(`  - Created ${i} drivers`);
    }
    console.log(`✓ Created ${drivers.length} drivers total`);

    // Create 60 stops spread across Delhi NCR region
    console.log('\nCreating bus stops...');
    const stops = [];
    const baseLat = 28.7041;
    const baseLng = 77.1025;
    const stopNames = [
      'Delhi Gate', 'Chandni Chowk', 'Rajiv Chowk', 'Central Secretariat', 'Lok Kalyan Marg',
      'Ramakrishna Puram', 'Nehru Place', 'Saket', 'Malviya Nagar', 'Vasant Vihar',
      'Greater Kailash', 'Defence Colony', 'Lajpat Nagar', 'South Extension', 'IIT Delhi',
      'Ashram', 'ISBT Kashmere Gate', 'Kashmere Gate', 'Karol Bagh', 'Rajendra Place',
      'Patel Nagar', 'Ramesh Nagar', 'Kalavati', 'Moti Nagar', 'Rajnath Singh Road',
      'New Delhi Station', 'Connaught Place', 'India Gate', 'Lodhi Gardens', 'Delhi Zoo',
      'North Avenue', 'Parliament Street', 'Rajpath', 'Vijay Chowk', 'Teen Murti Chowk',
      'Press Enclave', 'Munirka', 'Mehrauli', 'Kalkaji', 'Chhatarpur',
      'Bhera', 'Bijwasan', 'Chhatarpur Temple', 'Sangam Vihar', 'Kalkaji Mandir',
      'Govind Puri', 'Badarpur', 'Nehru Nagar', 'Dilshad Garden', 'Rohini',
      'Dwarka', 'Sector 8 Dwarka', 'Uttam Nagar', 'Janakpuri', 'Vikas Puri',
      'R.K. Ashram', 'Nizamuddin', 'Bahadur Shah Zafar Marg', 'Pragati Maidan', 'Mayur Vihar'
    ];
    
    for (let i = 0; i < 60; i++) {
      const stopNo = `S${String(1000 + i).padStart(4, '0')}`;
      const name = stopNames[i % stopNames.length];
      const lat = +(baseLat + (Math.random() - 0.5) * 0.15).toFixed(6);
      const lng = +(baseLng + (Math.random() - 0.5) * 0.15).toFixed(6);
      const s = await BusStop.create({ 
        stopNo, 
        name, 
        location: { lat, lng, address: `${name}, Delhi` } 
      });
      stops.push(s);
      if ((i + 1) % 15 === 0) console.log(`  - Created ${i + 1} stops`);
    }
    console.log(`✓ Created ${stops.length} stops total`);

    // Create 50 routes with proper weekly schedules
    console.log('\nCreating bus routes with schedules...');
    const routeNames = [
      'Express 1', 'Local 2', 'Limited Stop 3', 'Express 4', 'Circular 5',
      'North Connector', 'South Connector', 'East Connector', 'West Connector', 'Central Hub',
      'Airport Express', 'Railway Station Express', 'Market Express', 'City Center', 'Outer Ring',
      'Inner Ring', 'Metro Feeder 1', 'Metro Feeder 2', 'Night Express 1', 'Night Express 2',
      'Premium Express', 'Standard Local', 'Economy Route', 'Corporate Shuttle', 'Tourist Route',
      'Business District', 'Residential Area', 'Industrial Area', 'University Route', 'Hospital Route',
      'Mall Connector', 'Park Route', 'Garden Route', 'Heritage Route', 'Food Street Express',
      'Sports Complex', 'Cultural Center', 'Tech Park Express', 'Office Complex', 'Station Connector',
      'Cross City 1', 'Cross City 2', 'Cross City 3', 'Loop Route 1', 'Loop Route 2',
      'Radhey Shyam', 'Intercity Express', 'Regional Express', 'Local Circular', 'High Speed'
    ];

    const routes = [];
    for (let i = 0; i < 50; i++) {
      const routeNo = `R${String(1000 + i).padStart(4, '0')}_${['UP', 'DN'][i % 2]}`;
      const name = routeNames[i % routeNames.length];
      
      // Select 4-7 stops for this route
      const numStops = randomInt(4, 7);
      const selectedStopIndices = [];
      for (let j = 0; j < numStops; j++) {
        selectedStopIndices.push(randomInt(0, stops.length - 1));
      }
      
      const stopsForRoute = selectedStopIndices.map((idx, j) => ({
        stop: stops[idx]._id,
        duration: j === 0 ? 0 : randomInt(300, 1800) // 5-30 min intervals
      }));

      // Generate full weekly schedule with departure times
      const schedule = getScheduleForRoute();
      
      const rating = +(randomInt(30, 50) / 10).toFixed(1); // 3.0 - 5.0
      const r = await BusRoute.create({ 
        routeNo, 
        name, 
        stops: stopsForRoute, 
        schedule, 
        rating 
      });
      routes.push(r);
      if ((i + 1) % 10 === 0) console.log(`  - Created ${i + 1} routes`);
    }
    console.log(`✓ Created ${routes.length} routes with full schedules`);

    // Update stops to include routes
    console.log('\nUpdating stops with route references...');
    for (const r of routes) {
      const stopIds = r.stops.map(s => s.stop);
      await BusStop.updateMany({ _id: { $in: stopIds } }, { $addToSet: { routes: r._id } });
    }
    console.log('✓ Updated all stops with route references');

    // Create 150 buses assigned to routes and drivers
    console.log('\nCreating buses...');
    const busStatuses = ['na', 'in_route', 'delayed', 'cancelled', 'break_down'];
    const busTypes = ['other', 'red', 'green', 'blue', 'orange'];
    const buses = [];
    for (let i = 0; i < 150; i++) {
      const vehNo = `BUS${String(10000 + i).padStart(5, '0')}`;
      const info = { busType: busTypes[i % busTypes.length] };
      const status = busStatuses[i % busStatuses.length];
      const route = routes[i % routes.length];
      const driver = drivers[i % drivers.length];
      
      // Random location near a stop
      const randomStop = stops[randomInt(0, stops.length - 1)];
      const location = { 
        lat: randomStop.location.lat + (Math.random() - 0.5) * 0.01, 
        lng: randomStop.location.lng + (Math.random() - 0.5) * 0.01, 
        address: randomStop.location.address 
      };
      
      const b = await Bus.create({ vehNo, info, status, route: route._id, driver: driver._id, location });
      buses.push(b);
      if ((i + 1) % 30 === 0) console.log(`  - Created ${i + 1} buses`);
    }
    console.log(`✓ Created ${buses.length} buses total`);

    // Create 200 feedback entries
    console.log('\nCreating feedback entries...');
    const feedbacks = [];
    const feedbackTexts = [
      'Great service and on-time arrival!',
      'Good experience, driver was polite',
      'Clean bus and comfortable ride',
      'Fast and efficient service',
      'Decent service overall',
      'Could be better, slightly crowded',
      'Good value for money',
      'Reliable transport option',
      'Friendly staff',
      'Well-maintained vehicle'
    ];
    
    for (let i = 0; i < 200; i++) {
      const user = users[i % users.length];
      const route = routes[i % routes.length];
      const driver = drivers[i % drivers.length];
      const rating = randomInt(3, 5);
      const text = feedbackTexts[i % feedbackTexts.length];
      const f = await RouteFeedback.create({ 
        user: user._id, 
        route: route._id, 
        driver: driver._id, 
        rating, 
        text 
      });
      feedbacks.push(f);
      if ((i + 1) % 50 === 0) console.log(`  - Created ${i + 1} feedbacks`);
    }
    console.log(`✓ Created ${feedbacks.length} feedbacks total`);

    console.log('\n' + '='.repeat(60));
    console.log('✅ SEEDING COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log(`\nDatabase Summary:
      📱 Users: ${users.length}
      👨‍💼 Drivers: ${drivers.length}
      🚌 Bus Stops: ${stops.length}
      🛣️  Bus Routes: ${routes.length} (with full weekly schedules & departure times)
      🚐 Buses: ${buses.length}
      ⭐ Feedbacks: ${feedbacks.length}
    `);
    console.log('='.repeat(60) + '\n');
    process.exit(0);
  } catch (e) {
    console.error('❌ Seeding error:', e.message);
    console.error(e);
    process.exit(1);
  }
}

seed();
