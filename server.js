const express = require('express');
const dotenv = require('dotenv');
const userRoutes = require('./routes/userRoutes');
const patientRoutes = require('./routes/patientRoutes');
const measurementRoutes = require('./routes/measurementRoutes');

dotenv.config();  // Load environment variables from .env file

const app = express();
const port = process.env.PORT || 4000;

// Middleware to parse JSON bodies
app.use(express.json());

// Use routes
app.use('/api/users', userRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/measurements', measurementRoutes);

// Start the server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
