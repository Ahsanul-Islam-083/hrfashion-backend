import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('No URI');
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(process.env.DATABASE_NAME || 'hr-fashion');
    await db.collection('products').dropIndex('slug_1');
    console.log('Index dropped successfully');
  } catch(e) {
    console.error('Failed to drop index:', e.message);
  } finally {
    await client.close();
  }
}

run();
