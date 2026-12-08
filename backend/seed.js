require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const upsertUser = async (u) =>
  User.findOneAndUpdate(
    { email: u.email },
    { ...u, password: await bcrypt.hash(u.password, 10) },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const doctorUser = await upsertUser({ name: 'Dr. Asha Mehta', email: 'doctor@medislot.com', password: 'Doctor@123', phone: '9000000001', role: 'doctor' });
  await upsertUser({ name: 'Admin', email: 'admin@medislot.com', password: 'Admin@123', phone: '9000000002', role: 'admin' });
  await upsertUser({ name: 'Test Patient', email: 'patient@medislot.com', password: 'Patient@123', phone: '9000000003', role: 'patient' });

  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Asha Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true, userId: doctorUser._id },
    { name: 'Dr. Rohan Shah', specialization: 'Dermatology', consultationFee: 700, isAvailable: true },
    { name: 'Dr. Priya Nair', specialization: 'Pediatrics', consultationFee: 400, isAvailable: true },
    { name: 'Dr. Kiran Desai', specialization: 'Orthopedics', consultationFee: 900, isAvailable: false },
  ]);

  await Appointment.syncIndexes(); // replaces the old non-unique index with the new partial unique one
  console.log('Seeded. Doctor login doctor@medislot.com is linked to Dr. Asha Mehta.');
  console.log('NOTE: re-seeding recreates doctors with new ids, so old appointments will point to missing doctors. Clear them in Compass.');
  await mongoose.disconnect();
})();