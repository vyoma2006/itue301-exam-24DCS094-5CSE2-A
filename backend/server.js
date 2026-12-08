require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Register the event listener ONCE at start-up
require('./listeners/reminderListener');

const app = express();
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());
app.use(requestLogger); // global: applied to every request

app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/doctors', require('./routes/doctors'));
app.use('/api/v1/appointments', require('./routes/appointments'));

app.use(notFound);
app.use(errorHandler); // must be last

const Appointment = require('./models/Appointment');

const PORT = process.env.PORT || 5000;
connectDB().then(async () => {
  try {
    await Appointment.init(); // ensure the unique index exists before accepting requests
  } catch (err) {
    console.error('Index build failed (clear duplicate test appointments?):', err.message);
    process.exit(1);
  }
  app.listen(PORT, () => console.log(`MediSlot API running on port ${PORT}`));
});
