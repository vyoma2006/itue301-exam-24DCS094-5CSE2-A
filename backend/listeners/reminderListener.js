const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} - ${appointmentNo} (${doctorName}, ${date} ${timeSlot})`);
    await delay(2000); // simulate a slow SMS gateway
    console.log(`[REMINDER] done  ${new Date().toISOString()} - SMS sent for ${appointmentNo}`);
  } catch (err) {
    console.error('[REMINDER] failed:', err.message); // never crash the server
  }
});
