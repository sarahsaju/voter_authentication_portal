#!/usr/bin/env node
/**
 * Seed script: populates MongoDB admin collection with test admin user
 * Usage: node seed_admin.js
 */

const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');
require('dotenv').config();

const DB_URI = process.env.MONGO_URI || 'mongodb+srv://sarahsaju05:Sarah2005@cluster0.6ythqkk.mongodb.net/?appName=Cluster0';
const DB_NAME = process.env.DB_NAME || 'voter_verification';
const COLLECTION_NAME = 'admins';

async function seedAdmins() {
  const client = new MongoClient(DB_URI);

  try {
    await client.connect();
    console.log('✓ Connected to MongoDB');

    const db = client.db(DB_NAME);
    const adminsCollection = db.collection(COLLECTION_NAME);

    // Clear existing admins
    const deleteResult = await adminsCollection.deleteMany({});
    console.log(`✓ Cleared ${deleteResult.deletedCount} existing admin users`);

    // Hash demo admin password
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Insert demo admin
    const adminData = {
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'System Administrator',
      role: 'admin',
      created_at: new Date()
    };

    const insertResult = await adminsCollection.insertOne(adminData);
    console.log(`✓ Inserted demo admin user`);
    console.log(`\nDemo Admin Credentials:`);
    console.log(`  Email: admin@example.com`);
    console.log(`  Password: admin123`);

    // Create index on email
    await adminsCollection.createIndex({ email: 1 }, { unique: true });
    console.log('\n✓ Created unique index on email');

    console.log('\n✓ Admin user seeding complete!');
  } catch (error) {
    console.error('✗ Error seeding admin users:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seedAdmins();
