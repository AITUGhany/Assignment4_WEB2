const Measurement = require('../models/Measurement');

exports.getMeasurements = async (req, res) => {
  try {
    const { field = 'field1', start_date, end_date } = req.query;
    
    if (!['field1', 'field2', 'field3'].includes(field)) {
      return res.status(400).json({ error: 'Invalid field name' });
    }

    const filter = {};
    
    if (start_date || end_date) {
      filter.timestamp = {};
      if (start_date) {
        filter.timestamp.$gte = new Date(start_date);
      }
      if (end_date) {
        filter.timestamp.$lte = new Date(end_date);
      }
    }

    const data = await Measurement.find(filter)
      .select(`timestamp ${field}`)
      .sort({ timestamp: 1 })
      .limit(1000);

    const formattedData = data.map(item => ({
      timestamp: item.timestamp.toISOString(),
      value: item[field]
    }));

    res.json(formattedData);
  } catch (error) {
    console.error('Error fetching measurements:', error);
    res.status(500).json({ error: 'Failed to fetch data' });
  }
};

exports.getMetrics = async (req, res) => {
  try {
    const { field = 'field1', start_date, end_date } = req.query;
    
    const filter = {};
    if (start_date || end_date) {
      filter.timestamp = {};
      if (start_date) filter.timestamp.$gte = new Date(start_date);
      if (end_date) filter.timestamp.$lte = new Date(end_date);
    }

    const data = await Measurement.find(filter).select(field);
    const values = data.map(item => item[field]).filter(val => val != null);

    if (values.length === 0) {
      return res.json({
        avg: 0, min: 0, max: 0, stdDev: 0, count: 0
      });
    }

    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    
    const squareDiffs = values.map(value => Math.pow(value - avg, 2));
    const variance = squareDiffs.reduce((a, b) => a + b, 0) / values.length;
    const stdDev = Math.sqrt(variance);

    res.json({
      avg: parseFloat(avg.toFixed(2)),
      min: parseFloat(min.toFixed(2)),
      max: parseFloat(max.toFixed(2)),
      stdDev: parseFloat(stdDev.toFixed(2)),
      count: values.length
    });
  } catch (error) {
    console.error('Error calculating metrics:', error);
    res.status(500).json({ error: 'Failed to calculate metrics' });
  }
};

exports.importSampleData = async (req, res) => {
  try {
    const sampleData = [];
    const startDate = new Date('2024-01-01');
    
    for (let i = 0; i < 365; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const baseTemp = 15 + 10 * Math.sin(i / 58);
      const temp = baseTemp + (Math.random() * 5 - 2.5);
      
      const humidity = 50 + 20 * Math.sin(i / 30) + (Math.random() * 10 - 5);
      const co2 = 400 + 50 * Math.sin(i / 45) + (Math.random() * 20 - 10);
      
      sampleData.push({
        timestamp: date,
        field1: parseFloat(temp.toFixed(1)),
        field2: parseFloat(humidity.toFixed(1)),
        field3: Math.round(co2),
        location: i % 3 === 0 ? 'Location A' : 'Location B'
      });
    }
    
    await Measurement.deleteMany({});
    await Measurement.insertMany(sampleData);
    
    res.json({ 
      message: `Imported ${sampleData.length} records`,
      sample: sampleData.slice(0, 3)
    });
  } catch (error) {
    console.error('Error importing sample data:', error);
    res.status(500).json({ error: 'Failed to import data' });
  }
};