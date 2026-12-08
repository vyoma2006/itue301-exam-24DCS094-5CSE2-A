require('dotenv').config();
const mongoose = require('mongoose');
const Appointment = require('./models/Appointment');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  try {
    await Appointment.collection.dropIndex('doctorId_1_date_1_timeSlot_1');
    console.log('Dropped old index');
  } catch (err) {
    console.log('Old index not dropped:', err.message);
  }
  await Appointment.createIndexes(); // builds the new unique partial index
  console.log('Indexes now:', (await Appointment.collection.indexes()).map((i) => i.name));
  await mongoose.disconnect();
})().catch((e) => {
  console.error('Failed:', e.message);
  process.exit(1);
});