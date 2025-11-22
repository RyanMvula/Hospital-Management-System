const { db, encrypt, decrypt } = require('../config/database');

class Patient {
  // Create a new patient
  static create(patientData, callback) {
    const {
      firstName,
      lastName,
      dateOfBirth,
      gender,
      phoneNumber,
      email,
      address,
      emergencyContact,
      medicalHistory,
      allergies
    } = patientData;

    // Generate unique patient ID
    const patientId = 'PAT' + Date.now().toString().slice(-6);

    const sql = `INSERT INTO patients (
      patient_id, first_name, last_name, date_of_birth, gender, 
      phone_number, email, address, emergency_contact, medical_history, allergies
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.run(sql, [
      patientId,
      firstName,
      lastName,
      dateOfBirth,
      gender,
      encrypt(phoneNumber || ''),
      encrypt(email || ''),
      encrypt(address || ''),
      encrypt(emergencyContact || ''),
      medicalHistory,
      allergies
    ], function(err) {
      if (err) return callback(err);
      callback(null, { id: this.lastID, patientId });
    });
  }

  // Get all patients (basic info only)
  static findAll(callback) {
    const sql = `SELECT id, patient_id, first_name, last_name, date_of_birth, gender 
                 FROM patients ORDER BY created_at DESC`;
    
    db.all(sql, [], callback);
  }

  // Get patient by ID with decrypted sensitive data
  static findById(id, callback) {
    const sql = `SELECT * FROM patients WHERE id = ?`;
    
    db.get(sql, [id], (err, row) => {
      if (err) return callback(err);
      if (!row) return callback(null, null);

      // Decrypt sensitive fields
      const patient = {
        ...row,
        phoneNumber: row.phone_number ? decrypt(row.phone_number) : '',
        email: row.email ? decrypt(row.email) : '',
        address: row.address ? decrypt(row.address) : '',
        emergencyContact: row.emergency_contact ? decrypt(row.emergency_contact) : ''
      };

      callback(null, patient);
    });
  }

  // Search patients by name or patient ID
  static search(query, callback) {
    const sql = `SELECT id, patient_id, first_name, last_name, date_of_birth, gender 
                 FROM patients 
                 WHERE first_name LIKE ? OR last_name LIKE ? OR patient_id LIKE ?
                 ORDER BY last_name, first_name`;
    
    const searchTerm = `%${query}%`;
    db.all(sql, [searchTerm, searchTerm, searchTerm], callback);
  }

  // Update patient information
  static update(id, patientData, callback) {
    const {
      firstName,
      lastName,
      dateOfBirth,
      gender,
      phoneNumber,
      email,
      address,
      emergencyContact,
      medicalHistory,
      allergies
    } = patientData;

    const sql = `UPDATE patients SET 
      first_name = ?, last_name = ?, date_of_birth = ?, gender = ?,
      phone_number = ?, email = ?, address = ?, emergency_contact = ?,
      medical_history = ?, allergies = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`;

    db.run(sql, [
      firstName,
      lastName,
      dateOfBirth,
      gender,
      encrypt(phoneNumber || ''),
      encrypt(email || ''),
      encrypt(address || ''),
      encrypt(emergencyContact || ''),
      medicalHistory,
      allergies,
      id
    ], function(err) {
      if (err) return callback(err);
      callback(null, { changes: this.changes });
    });
  }
}

module.exports = Patient;