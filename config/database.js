const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'usermanagement';

let client = null;
let db = null;

async function connect() {
    if (db) return db;
    client = new MongoClient(uri);
    await client.connect();
    db = client.db(dbName);
    await ensureIndexes(db);
    console.log('Connected to MongoDB');
    return db;
}

async function ensureIndexes(database) {
    const users = database.collection('users');
    
    try {
        // Drop existing indexes if they exist (except _id)
        const indexes = await users.indexes();
        for (const index of indexes) {
            if (index.name !== '_id_') {
                await users.dropIndex(index.name).catch(() => {});
            }
        }
        
        // Create unique indexes
        await users.createIndex({ username: 1 }, { unique: true });
        await users.createIndex({ email: 1 }, { unique: true });
        console.log('✓ Indexes created successfully');
    } catch (error) {
        console.log('Index creation warning:', error.message);
    }
}

async function getDb() {
    if (!db) await connect();
    return db;
}

async function close() {
    if (client) {
        await client.close();
        client = null;
        db = null;
        console.log('MongoDB connection closed');
    }
}

module.exports = { connect, getDb, close };
