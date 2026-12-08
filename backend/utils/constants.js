const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const VISIT_TYPES = ['in-person', 'video'];
const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];
const STATUSES = [...STATUS_FLOW, 'cancelled'];

// fee = consultationFee, or 80% for video (rounded to nearest rupee)
const calcFee = (consultationFee, visitType) =>
  Math.round(visitType === 'video' ? consultationFee * 0.8 : consultationFee);

module.exports = { SLOTS, VISIT_TYPES, STATUS_FLOW, STATUSES, calcFee };
