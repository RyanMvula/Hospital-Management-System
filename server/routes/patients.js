const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const patientController = require('../controllers/patientController');

// Validation rules
const patientValidation = [
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('dateOfBirth').isDate().withMessage('Valid date of birth is required'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Valid gender is required'),
  body('email').optional().isEmail().withMessage('Valid email address required'),
  body('phoneNumber').optional().isMobilePhone().withMessage('Valid phone number required')
];

const idValidation = [
  param('id').isInt({ min: 1 }).withMessage('Valid patient ID is required')
];

// Routes
router.post('/patients', patientValidation, patientController.createPatient);
router.get('/patients', patientController.getAllPatients);
router.get('/patients/search', patientController.searchPatients);
router.get('/patients/:id', idValidation, patientController.getPatientById);
router.put('/patients/:id', [...idValidation, ...patientValidation], patientController.updatePatient);

module.exports = router;