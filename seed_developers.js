#!/usr/bin/env node
/**
 * Seed script: populates MongoDB developers collection with test developer user
 * Usage: node seed_developers.js
 */

const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');
require('dotenv').config();

const DB_URI = process.env.MONGO_URI || 'mongodb+srv://sarahsaju05:Sarah2005@cluster0.6ythqkk.mongodb.net/?appName=Cluster0';
const DB_NAME = process.env.DB_NAME || 'voter_verification';
const COLLECTION_NAME = 'developers';

async function seedDevelopers() {
  const client = new MongoClient(DB_URI);

  try {
    await client.connect();
    console.log('✓ Connected to MongoDB');

    const db = client.db(DB_NAME);
    const developersCollection = db.collection(COLLECTION_NAME);

    // Clear existing developers
    const deleteResult = await developersCollection.deleteMany({});
    console.log(`✓ Cleared ${deleteResult.deletedCount} existing developer users`);

    // Hash demo developer password
    const hashedPassword = await bcrypt.hash('dev123', 10);

    // Insert demo developer
    const developerData = {
      email: 'developer@example.com',
      password: hashedPassword,
      name: 'System Developer',
      role: 'developer',
      created_at: new Date()
    };

    const insertResult = await developersCollection.insertOne(developerData);
    console.log(`✓ Inserted demo developer user`);
    console.log(`\nDemo Developer Credentials:`);
    console.log(`  Email: developer@example.com`);
    console.log(`  Password: dev123`);

    // Create index on email
    await developersCollection.createIndex({ email: 1 }, { unique: true });
    console.log('\n✓ Created unique index on email');

    console.log('\n✓ Developer user seeding complete!');
  } catch (error) {
    console.error('✗ Error seeding developer users:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seedDevelopers();
