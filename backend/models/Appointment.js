const mongoose = require('mongoose');
const { SLOTS, VISIT_TYPES, STATUSES, STATUS_FLOW } = require('../utils/constants');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: { type: String, required: true, unique: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: Date, required: [true, 'Date is required'] },
    timeSlot: { type: String, enum: { values: SLOTS, message: 'Invalid time slot' }, required: true },
    visitType: { type: String, enum: VISIT_TYPES, default: 'in-person' },
    fee: { type: Number, min: 0 },
    status: { type: String, enum: STATUSES, default: 'booked' },
  },
  { timestamps: true }
);

// UNIQUE only for active (non-cancelled) appointments.
// A cancelled booking drops out of the index, so the slot can be booked again.
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  { unique: true, partialFilterExpression: { status: { $in: STATUS_FLOW } } }
);
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);