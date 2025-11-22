const Patient = require('../models/Patient');
const { validationResult } = require('express-validator');

const patientController = {
  // Create a new patient
  createPatient: (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    Patient.create(req.body, (err, result) => {
      if (err) {
        console.error('Error creating patient:', err);
        return res.status(500).json({ 
          error: 'Failed to create patient record',
          details: err.message 
        });
      }

      res.status(201).json({
        message: 'Patient created successfully',
        patient: result
      });
    });
  },

  // Get all patients
  getAllPatients: (req, res) => {
    Patient.findAll((err, patients) => {
      if (err) {
        console.error('Error fetching patients:', err);
        return res.status(500).json({ error: 'Failed to fetch patients' });
      }

      res.json({ patients });
    });
  },

  // Get patient by ID
  getPatientById: (req, res) => {
    const patientId = req.params.id;

    Patient.findById(patientId, (err, patient) => {
      if (err) {
        console.error('Error fetching patient:', err);
        return res.status(500).json({ error: 'Failed to fetch patient' });
      }

      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }

      res.json({ patient });
    });
  },

  // Search patients
  searchPatients: (req, res) => {
    const query = req.query.q;
    
    if (!query || query.length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters long' });
    }

    Patient.search(query, (err, patients) => {
      if (err) {
        console.error('Error searching patients:', err);
        return res.status(500).json({ error: 'Search failed' });
      }

      res.json({ patients });
    });
  },

  // Update patient
  updatePatient: (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const patientId = req.params.id;

    Patient.update(patientId, req.body, (err, result) => {
      if (err) {
        console.error('Error updating patient:', err);
        return res.status(500).json({ error: 'Failed to update patient' });
      }

      if (result.changes === 0) {
        return res.status(404).json({ error: 'Patient not found' });
      }

      res.json({ message: 'Patient updated successfully' });
    });
  }
};

module.exports = patientController;