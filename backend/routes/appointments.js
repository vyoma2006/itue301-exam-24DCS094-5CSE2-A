const router = require('express').Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const asyncHandler = require('../utils/asyncHandler');
const appointmentEvents = require('../events/appointmentEvents');
const { STATUS_FLOW, calcFee } = require('../utils/constants');

const makeAppointmentNo = () => `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

// Book
router.post('/', authGuard, authorize('patient'), validateAppointment, asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body; // any client "fee" is ignored

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available' });
  }

  const dateObj = new Date(`${date}T00:00:00.000Z`); // midnight UTC

  // Friendly early check (fast path). The unique index below is the real guarantee.
  const clash = await Appointment.findOne({ doctorId, date: dateObj, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) {
    return res.status(409).json({ success: false, message: 'This slot is already booked for the doctor' });
  }

  let appointment;
  try {
    appointment = await Appointment.create({
      appointmentNo: makeAppointmentNo(),
      patientId: req.user.id,
      doctorId,
      date: dateObj,
      timeSlot,
      visitType,
      fee: calcFee(doctor.consultationFee, visitType),
    });
  } catch (err) {
    // Two requests passed the check at the same moment: the DB rejects the loser
    if (err.code === 11000 && err.keyPattern && err.keyPattern.timeSlot) {
      return res.status(409).json({ success: false, message: 'This slot was just booked by someone else. Please pick another.' });
    }
    throw err;
  }

  // Fire-and-forget: the 201 below does NOT wait for the reminder
  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date,
    timeSlot,
  });

  res.status(201).json({ success: true, data: appointment });
}));

// Patient: my appointments (newest first)
router.get('/my', authGuard, authorize('patient'), asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');
  res.json({ success: true, data: appointments });
}));

// Doctor: appointments booked with ME, with patient details
router.get('/doctor', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user.id });
  if (!doctor) {
    return res.status(404).json({ success: false, message: 'No doctor profile is linked to this account' });
  }
  const appointments = await Appointment.find({ doctorId: doctor._id })
    .sort({ date: 1, timeSlot: 1 }) // upcoming first
    .populate('patientId', 'name email phone');
  res.json({
    success: true,
    doctor: { id: doctor._id, name: doctor.name, specialization: doctor.specialization, isAvailable: doctor.isAvailable },
    data: appointments,
  });
}));

// Cancel (owner only)
router.patch('/:id/cancel', authGuard, asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (String(appointment.patientId) !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own appointment' });
  }
  if (appointment.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
  }
  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');
  res.json({ success: true, data: appointment });
}));

// Move forward one step (doctor only, and only for their own appointments)
router.patch('/:id/status', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

  const doctor = await Doctor.findOne({ userId: req.user.id });
  if (!doctor || String(appointment.doctorId) !== String(doctor._id)) {
    return res.status(403).json({ success: false, message: 'This appointment is not with you' });
  }

  const current = STATUS_FLOW.indexOf(appointment.status);
  if (current === -1 || current === STATUS_FLOW.length - 1) {
    return res.status(400).json({ success: false, message: `Cannot move from "${appointment.status}"` });
  }
  const next = STATUS_FLOW[current + 1];
  if (req.body.status && req.body.status !== next) {
    return res.status(400).json({ success: false, message: `Invalid move. Next allowed status is "${next}"` });
  }
  appointment.status = next;
  await appointment.save();
  await appointment.populate('patientId', 'name email phone');
  res.json({ success: true, data: appointment });
}));

module.exports = router;