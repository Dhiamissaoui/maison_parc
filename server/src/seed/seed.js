import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { Equipment } from '../models/Equipment.js';
import { seedEquipments } from './data.js';

async function seed() {
  try {
    await connectDatabase(process.env.MONGO_URI);
    await Equipment.deleteMany({});
    const inserted = await Equipment.insertMany(seedEquipments);
    console.log(`[seed] ${inserted.length} équipements insérés.`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('[seed] failed:', error.message);
    process.exit(1);
  }
}

seed();
