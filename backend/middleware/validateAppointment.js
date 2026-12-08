const mongoose = require('mongoose');
const { SLOTS, VISIT_TYPES } = require('../utils/constants');

// Runs BEFORE any database call
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const errors = [];

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) errors.push('doctorId must be a valid ObjectId');

  const validFormat = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
  if (!validFormat || isNaN(new Date(`${date}T00:00:00.000Z`))) {
    errors.push('date must be a valid date (YYYY-MM-DD)');
  } else if (date < new Date().toISOString().slice(0, 10)) {
    errors.push('date cannot be in the past');
  }

  if (!SLOTS.includes(timeSlot)) errors.push(`timeSlot must be one of: ${SLOTS.join(', ')}`);
  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    errors.push(`visitType must be one of: ${VISIT_TYPES.join(', ')}`);
  }

  if (errors.length) return res.status(400).json({ success: false, message: errors.join('; '), errors });
  next();
};
