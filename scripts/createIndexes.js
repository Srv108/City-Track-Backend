/*
  Create database indexes for optimal query performance
  - Run: node scripts/createIndexes.js
*/

require('dotenv').config();
const mongoose = require('mongoose');
const { BusStop, Bus } = require('../src/models');

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://srvbr009_db_user:VT44hl0VysoVi8S5@cluster0.ftiducn.mongodb.net/?appName=Cluster0';

async function connect() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB:', MONGO_URI);
}

async function createIndexes() {
  try {
    await connect();

    // Create 2dsphere index for geospatial queries (optional, for future use)
    // await BusStop.collection.createIndex({ 'location': '2dsphere' });
    // await Bus.collection.createIndex({ 'location': '2dsphere' });
    // console.log('Created 2dsphere indexes');

    // Create text indexes for search
    await BusStop.collection.createIndex({ 'name': 'text', 'stopNo': 'text' });
    await Bus.collection.createIndex({ 'vehNo': 'text' });
    console.log('Created text indexes for search');

    console.log('All indexes created successfully.');
    process.exit(0);
  } catch (e) {
    console.error('Error creating indexes:', e);
    process.exit(1);
  }
}

createIndexes();
