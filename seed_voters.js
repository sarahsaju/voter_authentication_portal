#!/usr/bin/env node
/**
 * Seed script: populates MongoDB voters collection with test data
 * Usage: node seed_voters.js
 * 
 * Prerequisites:
 * - MongoDB running and MONGO_URI set in .env (or edit DB_URI below)
 * - Node.js with mongodb package installed (npm install mongodb)
 */

const { MongoClient } = require('mongodb');
require('dotenv').config();

const DB_URI = process.env.MONGO_URI || 'mongodb+srv://sarahsaju05:Sarah2005@cluster0.6ythqkk.mongodb.net/?appName=Cluster0';
const DB_NAME = process.env.DB_NAME || 'voter_verification';
const COLLECTION_NAME = 'users';

// Sample voter data (matching the passport_images folder IDs)
const VOTERS = [
  {
    id_visible: 'AM.EN.U4ECE23108',
    name: 'BETHA JYOTHI SWAROOP',
    email: 'voter1@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23111',
    name: 'VOTER TWO',
    email: 'voter2@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23112',
    name: 'VOTER THREE',
    email: 'voter3@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23115',
    name: 'VOTER FOUR',
    email: 'voter4@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23120',
    name: 'VOTER FIVE',
    email: 'voter5@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23126',
    name: 'VOTER SIX',
    email: 'voter6@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23134',
    name: 'VOTER SEVEN',
    email: 'voter7@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23136',
    name: 'VOTER EIGHT',
    email: 'voter8@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23138',
    name: 'VOTER NINE',
    email: 'voter9@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23139',
    name: 'VOTER TEN',
    email: 'voter10@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23142',
    name: 'VOTER ELEVEN',
    email: 'voter11@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23145',
    name: 'VOTER TWELVE',
    email: 'voter12@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23148',
    name: 'VOTER THIRTEEN',
    email: 'voter13@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23150',
    name: 'VOTER FOURTEEN',
    email: 'voter14@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23151',
    name: 'VOTER FIFTEEN',
    email: 'voter15@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23161',
    name: 'VOTER SIXTEEN',
    email: 'voter16@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23164',
    name: 'VOTER SEVENTEEN',
    email: 'voter17@example.com',
    enrolled: true,
    created_at: new Date()
  },
  {
    id_visible: 'AM.EN.U4ECE23165',
    name: 'VOTER EIGHTEEN',
    email: 'voter18@example.com',
    enrolled: true,
    created_at: new Date()
  }
];

async function seedDatabase() {
  const client = new MongoClient(DB_URI);

  try {
    await client.connect();
    console.log('✓ Connected to MongoDB');

    const db = client.db(DB_NAME);
    const usersCollection = db.collection(COLLECTION_NAME);

    // Clear existing voters
    const deleteResult = await usersCollection.deleteMany({});
    console.log(`✓ Cleared ${deleteResult.deletedCount} existing voters`);

    // Insert test voters
    const insertResult = await usersCollection.insertMany(VOTERS);
    console.log(`✓ Inserted ${insertResult.insertedCount} test voters`);

    // Print inserted voter IDs
    console.log('\nSeeded voters:');
    VOTERS.forEach((voter, index) => {
      console.log(`  ${index + 1}. ${voter.id_visible} - ${voter.name}`);
    });

    // Create index on id_visible for faster lookups
    await usersCollection.createIndex({ id_visible: 1 }, { unique: true });
    console.log('\n✓ Created unique index on id_visible');

    console.log('\n✓ Database seeding complete!');
  } catch (error) {
    console.error('✗ Error seeding database:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seedDatabase();
