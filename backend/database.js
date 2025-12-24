const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');

const DB_PATH = path.join(__dirname, 'secure-identity.db');
const SALT_ROUNDS = 10;

// Initialize database
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log(' Connected to SQLite database');
    initializeTables();
  }
});

// Create tables
function initializeTables() {
  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Profiles table
    db.run(`
      CREATE TABLE IF NOT EXISTS profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        date_of_birth TEXT,
        address TEXT,
        encrypted_aadhaar TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    console.log(' Database tables initialized');
  });
}

// User operations
function createUser(email, password, fullName) {
  return new Promise((resolve, reject) => {
    bcrypt.hash(password, SALT_ROUNDS, (err, hash) => {
      if (err) return reject(err);

      db.run(
        'INSERT INTO users (email, password_hash, full_name) VALUES (?, ?, ?)',
        [email, hash, fullName],
        function(err) {
          if (err) {
            if (err.message.includes('UNIQUE')) {
              reject(new Error('Email already exists'));
            } else {
              reject(err);
            }
          } else {
            // Auto-create profile for new user
            createProfile({
              userId: this.lastID,
              fullName,
              email,
              phone: null,
              dateOfBirth: null,
              address: null,
              encryptedAadhaar: null
            }).then(() => {
              resolve(this.lastID);
            }).catch(reject);
          }
        }
      );
    });
  });
}

function loginUser(email, password) {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT id, email, password_hash, full_name FROM users WHERE email = ?',
      [email],
      (err, row) => {
        if (err) return reject(err);
        if (!row) return reject(new Error('User not found'));

        bcrypt.compare(password, row.password_hash, (err, result) => {
          if (err) return reject(err);
          if (!result) return reject(new Error('Invalid password'));

          resolve({
            id: row.id,
            email: row.email,
            full_name: row.full_name
          });
        });
      }
    );
  });
}

// Profile operations
function createProfile(profileData) {
  return new Promise((resolve, reject) => {
    const { userId, fullName, email, phone, dateOfBirth, address, encryptedAadhaar } = profileData;

    db.run(
      `INSERT INTO profiles (user_id, full_name, email, phone, date_of_birth, address, encrypted_aadhaar)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, fullName, email, phone, dateOfBirth, address, encryptedAadhaar],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE')) {
            reject(new Error('Profile already exists for this user'));
          } else {
            reject(err);
          }
        } else {
          resolve(this.lastID);
        }
      }
    );
  });
}

function getProfile(userId) {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT id, user_id, full_name, email, phone, date_of_birth, address, encrypted_aadhaar, created_at, updated_at
       FROM profiles WHERE user_id = ?`,
      [userId],
      (err, row) => {
        if (err) return reject(err);
        resolve(row);
      }
    );
  });
}

function updateProfile(userId, profileData) {
  return new Promise((resolve, reject) => {
    const fields = [];
    const values = [];

    if (profileData.fullName !== undefined) {
      fields.push('full_name = ?');
      values.push(profileData.fullName);
    }
    if (profileData.email !== undefined) {
      fields.push('email = ?');
      values.push(profileData.email);
    }
    if (profileData.phone !== undefined) {
      fields.push('phone = ?');
      values.push(profileData.phone);
    }
    if (profileData.dateOfBirth !== undefined) {
      fields.push('date_of_birth = ?');
      values.push(profileData.dateOfBirth);
    }
    if (profileData.address !== undefined) {
      fields.push('address = ?');
      values.push(profileData.address);
    }
    if (profileData.encryptedAadhaar !== undefined) {
      fields.push('encrypted_aadhaar = ?');
      values.push(profileData.encryptedAadhaar);
    }

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(userId);

    if (fields.length === 1) {
      return resolve(); // Only timestamp update
    }

    db.run(
      `UPDATE profiles SET ${fields.join(', ')} WHERE user_id = ?`,
      values,
      function(err) {
        if (err) return reject(err);
        resolve(this.changes);
      }
    );
  });
}

function getDatabasePath() {
  return DB_PATH;
}

module.exports = {
  createUser,
  loginUser,
  createProfile,
  getProfile,
  updateProfile,
  getDatabasePath
};
