const router = require('express').Router();
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../utils/asyncHandler');
const { cache, DOCTORS_KEY } = require('../utils/cache');

router.get('/', asyncHandler(async (req, res) => {
  const cached = cache.get(DOCTORS_KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, data: cached });
  }
  const doctors = await Doctor.find().select('-userId').lean();
  cache.set(DOCTORS_KEY, doctors);
  res.set('X-Cache', 'MISS');
  res.json({ success: true, data: doctors });
}));

router.patch('/:id', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
  if (!doctor.userId || String(doctor.userId) !== req.user.id) {
  return res.status(403).json({
    success: false,
    message: 'You can only change your own availability'
  });
}
  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  cache.del(DOCTORS_KEY); // next GET is a MISS with fresh data
  res.json({ success: true, data: doctor });
}));

module.exports = router;
