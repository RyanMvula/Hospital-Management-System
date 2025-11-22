const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const dbPath = path.join(__dirname, 'clinic.db');

const db = new sqlite3.Database(dbPath);

// Create admin user
async function createDefaultUser() {
  const passwordHash = await bcrypt.hash('admin123', 12);
  
  db.run(`INSERT OR IGNORE INTO users (username, password_hash, role, full_name) 
          VALUES (?, ?, ?, ?)`, 
          ['admin', passwordHash, 'Admin', 'System Administrator'], 
          function(err) {
            if (err) {
              console.error('Error creating default user:', err);
            } else {
              console.log('Default user created: admin / admin123');
            }
          });
}

// Initialize database
db.serialize(() => {
  console.log('Initializing clinic database...');
  
  // create tables by the database config
  createDefaultUser();
  
  // Adding sample data for testing
  db.run(`INSERT OR IGNORE INTO patients 
          (patient_id, first_name, last_name, date_of_birth, gender, phone_number) 
          VALUES (?, ?, ?, ?, ?, ?)`, 
          ['PAT001', 'Ryan', 'Mvula', '1997-11-18', 'Male', 'encrypted_phone_placeholder']);

  console.log('Database initialization complete!');
});

db.close();