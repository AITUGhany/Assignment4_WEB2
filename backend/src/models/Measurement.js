const mongoose = require('mongoose');

const measurementSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    required: true,
    index: true
  },
  field1: {
    type: Number,
    description: "Temperature or sales"
  },
  field2: {
    type: Number,
    description: "Humidity or customer satisfaction"
  },
  field3: {
    type: Number,
    description: "CO2 levels or website traffic"
  },
  location: {
    type: String,
    default: "Default"
  }
}, {
  timestamps: true
});

measurementSchema.index({ timestamp: 1, field1: 1 });

module.exports = mongoose.model('Measurement', measurementSchema);