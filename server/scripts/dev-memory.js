/**
 * Local demo only: serves the API against a temporary in-memory MongoDB.
 * Use this to explore the app without a MongoDB Atlas connection string.
 * Data is wiped when the process stops.
 */
import 'dotenv/config';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';
import { Equipment } from '../src/models/Equipment.js';
import { seedEquipments } from '../src/seed/data.js';

const PORT = Number(process.env.PORT) || 5000;

const mongod = await MongoMemoryServer.create({ instance: { dbName: 'maison-parc' } });
const uri = mongod.getUri('maison-parc');
await connectDatabase(uri);

if ((await Equipment.estimatedDocumentCount()) === 0) {
  await Equipment.insertMany(seedEquipments);
  console.log(`[demo] ${seedEquipments.length} équipements de démonstration insérés.`);
}

const app = createApp();
app.listen(PORT, () => {
  console.log(`[demo] Maison Parc API (in-memory MongoDB) on http://localhost:${PORT}`);
});

async function shutdown() {
  await mongoose.disconnect();
  await mongod.stop();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
