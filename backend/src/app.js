const express = require('express');
const cors = require('cors');
const measurementRoutes = require('./routes/measurementRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('../frontend'));

app.use('/api/measurements', measurementRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;