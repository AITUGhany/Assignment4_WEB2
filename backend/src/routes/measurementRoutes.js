const express = require('express');
const router = express.Router();
const {
  getMeasurements,
  getMetrics,
  importSampleData
} = require('../controllers/measurementController');

router.get('/', getMeasurements);
router.get('/metrics', getMetrics);
router.post('/import-sample', importSampleData);

module.exports = router;