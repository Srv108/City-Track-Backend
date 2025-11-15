/*
  Seed script for Bus Tracking Backend
  - Usage: set MONGO_URI in .env or rely on mongodb://127.0.0.1:27017/bustracking
  - Run: node scripts/seed.js
*/

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const { User, Driver, BusStop, BusRoute, Bus, RouteFeedback } = require('../src/models');

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://srvbr009_db_user:VT44hl0VysoVi8S5@cluster0.ftiducn.mongodb.net/?appName=Cluster0';

async function connect() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB:', MONGO_URI);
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
  console.log('Cleared existing collections');
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seed() {
  try {
    await connect();
    await clearAll();

    const passwordHash = await bcrypt.hash('password123', 10);

    // Create 20 users
    const users = [];
    for (let i = 1; i <= 20; i++) {
      const phone = '9' + (100000000 + i).toString();
      const email = `user${i}@example.com`;
      const name = `User ${i}`;
      const u = await User.create({ name, phone, email, password: passwordHash });
      users.push(u);
    }
    console.log(`Created ${users.length} users`);

    // Create 20 drivers
    const drivers = [];
    for (let i = 1; i <= 20; i++) {
      const phone = '8' + (100000000 + i).toString();
      const email = `driver${i}@example.com`;
      const name = `Driver ${i}`;
      const d = await Driver.create({ name, phone, email, password: passwordHash });
      drivers.push(d);
    }
    console.log(`Created ${drivers.length} drivers`);

    // Create 20 stops
    const stops = [];
    const baseLat = 28.7041;
    const baseLng = 77.1025;
    for (let i = 1; i <= 20; i++) {
      const stopNo = `S${100 + i}`;
      const name = `Stop ${i}`;
      const lat = +(baseLat + i * 0.001).toFixed(6);
      const lng = +(baseLng + i * 0.001).toFixed(6);
      const s = await BusStop.create({ stopNo, name, location: { lat, lng, address: `${name} address` } });
      stops.push(s);
    }
    console.log(`Created ${stops.length} stops`);

    // Create 20 routes, each referencing 4 stops
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const routes = [];
    for (let i = 1; i <= 20; i++) {
      const routeNo = `R${100 + i}_UP`;
      const name = `Route ${i}`;
      const stopIndices = [ (i-1) % stops.length, i % stops.length, (i+1) % stops.length, (i+2) % stops.length ];
      const stopsForRoute = stopIndices.map((idx, j) => ({ stop: stops[idx]._id, duration: j === 0 ? 0 : randomInt(300, 1200) }));
      const schedule = [ { day: days[i % days.length], departureTime: ['08:00', '10:00', '12:00'] } ];
      const rating = +(randomInt(30, 50) / 10).toFixed(1); // 3.0 - 5.0
      const r = await BusRoute.create({ routeNo, name, stops: stopsForRoute, schedule, rating });
      routes.push(r);
    }
    console.log(`Created ${routes.length} routes`);

    // Update stops to include routes
    for (const r of routes) {
      const stopIds = r.stops.map(s => s.stop);
      await BusStop.updateMany({ _id: { $in: stopIds } }, { $addToSet: { routes: r._id } });
    }

    // Create 20 buses assigned to random route and driver
    const busStatuses = ['na','in_route','delayed','cancelled','break_down'];
    const busTypes = ['other','red','green','blue','orange'];
    const buses = [];
    for (let i = 1; i <= 20; i++) {
      const vehNo = `BUS${String(1000 + i).padStart(4,'0')}`;
      const info = { busType: busTypes[i % busTypes.length] };
      const status = busStatuses[i % busStatuses.length];
      const route = routes[i % routes.length];
      const driver = drivers[i % drivers.length];
      const locStop = stops[i % stops.length];
      const location = { lat: locStop.location.lat + 0.0002, lng: locStop.location.lng + 0.0002, address: locStop.location.address };
      const b = await Bus.create({ vehNo, info, status, route: route._id, driver: driver._id, location });
      buses.push(b);
    }
    console.log(`Created ${buses.length} buses`);

    // Create 20 feedback entries
    const feedbacks = [];
    for (let i = 1; i <= 20; i++) {
      const user = users[i % users.length];
      const route = routes[i % routes.length];
      const driver = drivers[i % drivers.length];
      const rating = randomInt(3,5);
      const text = `Feedback ${i}: sample feedback text`;
      const f = await RouteFeedback.create({ user: user._id, route: route._id, driver: driver._id, rating, text });
      feedbacks.push(f);
    }
    console.log(`Created ${feedbacks.length} feedbacks`);

    console.log('Seeding completed successfully.');
    process.exit(0);
  } catch (e) {
    console.error('Seeding error:', e);
    process.exit(1);
  }
}

seed();
