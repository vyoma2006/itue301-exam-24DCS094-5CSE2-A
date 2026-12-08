# MediSlot: Clinic Appointment Booking System
ITUE301 Open-Book Practical Exam, Set B (React + Express + MongoDB/Mongoose)

## Run steps
**MongoDB setup:** install MongoDB locally (or create a free Atlas cluster) and copy the connection string.

**Backend**
```bash
cd backend
cp .env.example .env        # fill MONGO_URI, JWT_SECRET, PORT
npm install
npm run seed                # 4 doctors (1 unavailable) + doctor/admin/patient users
npm start                   # or: node server.js   -> http://localhost:5000
```
Seeded logins: `doctor@medislot.com / Doctor@123`, `admin@medislot.com / Admin@123`, `patient@medislot.com / Patient@123`.
(The doctor account is created with `role: 'doctor'` directly in the DB. `/auth/register` always creates patients.)

**Frontend**
```bash
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev                 # http://localhost:5173
```

## API (all under /api/v1)
| Method | Endpoint | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /doctors | Public (cached 60s) |
| PATCH | /doctors/:id | Doctor |
| POST | /appointments | Patient |
| GET | /appointments/my | Patient |
| PATCH | /appointments/:id/cancel | Owner only |
| PATCH | /appointments/:id/status | Doctor |

## Richardson Maturity Model: Level 2
The API uses resource-based URLs (`/doctors`, `/appointments`) and proper HTTP verbs with meaningful status codes (200/201/400/401/403/404/409/500).
It does not return hypermedia links (HATEOAS), so it stops short of Level 3.

## Task 2: Bundle size (fill in from YOUR `npm run build`)
| Build | Main JS bundle size |
|---|---|
| Before lazy loading (DoctorPanel imported normally) | ___ kB |
| After lazy loading (React.lazy + Suspense) | ___ kB (+ separate `DoctorPanel-*.js` chunk) |

To measure "before": in `App.jsx` temporarily replace the `lazy(...)` line with `import DoctorPanel from './pages/DoctorPanel.jsx'`, run `npm run build`, note the size, then revert.

## Task 5: Cache timing (fill in from Postman, GET /api/v1/doctors)
| Run | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | ___ | ___ |
| 2 | ___ | ___ |
| 3 | ___ | ___ |
| **Average** | ___ | ___ |

Interpretation: ___ (e.g. "HIT responses are served from memory and are about N× faster because they skip the MongoDB query.")
Tip: to get a fresh MISS, call `PATCH /doctors/:id` (invalidates the cache) or wait 60s.

## Scaling analysis (3 instances behind a load balancer)
- **node-cache** lives in each process's memory, so instances hold different/stale copies (a doctor toggle on instance A leaves B and C stale up to 60s). Replace with a shared Redis cache and invalidate it centrally.
- **In-process EventEmitter** only reaches listeners in the same instance, and a crash loses queued reminders. Replace with a durable queue (Redis/BullMQ, RabbitMQ or SQS) with a separate worker.
- **Slot-clash check** (`findOne` then `create`) is a race: two instances can both see the slot as free. Add a unique partial index on `{doctorId, date, timeSlot}` (non-cancelled only) so the database rejects the second write (409), or use a transaction.
- All three come down to stateless service design: instances must keep no state in memory, with shared state in external stores (DB/Redis/queue), so any instance can serve any request.

## Report checklist ([RollNo]_SetB_Report.pdf)
1. MyAppointmentsPage with cards, badges and both filters
2. Postman: POST /appointments -> 201
3. Postman: 409 for a double-booked slot
4. Build output showing the DoctorPanel chunk + Network tab (Slow 3G) loading it only on /doctor
5. Postman headers: X-Cache MISS then HIT
6. Console: POST log line appears before `[REMINDER] done`
7. Compass/Atlas showing a saved Appointment
8. (Task 4) Postman showing one mapped error: ValidationError 400, duplicate email 409, or invalid id 400
