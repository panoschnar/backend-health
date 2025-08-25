const express = require('express');
const router = express.Router();
const { getAllMeasurements,
    getMeasurementById,
    createMeasurement,
    updateMeasurement,
    deleteMeasurement,
    getAllPatientMeasurements,
    getPatientMeasurementsByDate} = require('../controllers/measurementController');
    
const authenticateToken = require('../middleware/auth'); 

router.use(authenticateToken);

router.get('/', getAllMeasurements);
router.get('/:id', getMeasurementById);
router.post('/', createMeasurement);
router.put('/:id', updateMeasurement);
router.delete('/:id',deleteMeasurement);
router.get('/patient/:patientId',  getAllPatientMeasurements);
router.get('/patient/:patientId/by-date',  getPatientMeasurementsByDate);
module.exports = router;
