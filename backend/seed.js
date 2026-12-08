require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Asha Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Rohan Shah', specialization: 'Dermatology', consultationFee: 700, isAvailable: true },
    { name: 'Dr. Priya Nair', specialization: 'Pediatrics', consultationFee: 400, isAvailable: true },
    { name: 'Dr. Kiran Desai', specialization: 'Orthopedics', consultationFee: 900, isAvailable: false },
  ]);

  const users = [
    { name: 'Dr. Login', email: 'doctor@medislot.com', password: 'Doctor@123', phone: '9000000001', role: 'doctor' },
    { name: 'Admin', email: 'admin@medislot.com', password: 'Admin@123', phone: '9000000002', role: 'admin' },
    { name: 'Test Patient', email: 'patient@medislot.com', password: 'Patient@123', phone: '9000000003', role: 'patient' },
  ];
  for (const u of users) {
    await User.findOneAndUpdate(
      { email: u.email },
      { ...u, password: await bcrypt.hash(u.password, 10) },
      { upsert: true, setDefaultsOnInsert: true }
    );
  }
  console.log('Seeded 4 doctors (1 unavailable) and 3 users (doctor/admin/patient @medislot.com)');
  await mongoose.disconnect();
})();
