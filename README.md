# MediSlot – Doctor Appointment Booking System

**Open-Book Practical Examination – Set B**

| Detail | Information |
|---|---|
| Student Name | Vyoma Miteshkumar Patel |
| Roll Number | 24DCS094 |
| Batch | 5CSE2-A |
| Project Name | MediSlot |
| Frontend | React.js |
| Backend | Node.js and Express.js |
| Database | MongoDB |

---

## 1. Project Overview

MediSlot is a full-stack doctor appointment booking system developed using React.js, Node.js, Express.js, and MongoDB.

The application allows patients to register, log in, view available doctors, book appointments, and manage their appointments. Doctors can view appointments, update appointment statuses, and manage their availability.

The system implements JWT-based authentication, role-based authorization, appointment validation, caching, lazy loading, and event-driven reminder simulation.

### Main Features

- Patient registration and login
- JWT-based authentication
- Role-based access control
- Doctor listing and availability management
- Appointment booking with date and time-slot selection
- In-person and video consultations
- Appointment cancellation
- Doctor appointment management
- Appointment status updates
- Duplicate appointment prevention
- API response caching
- Lazy loading of the doctor dashboard
- Event-driven appointment reminder simulation
- Centralized error handling

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js 18 |
| Build Tool | Vite 5 |
| Routing | React Router DOM 6 |
| Backend | Node.js |
| API Framework | Express.js 4 |
| Database | MongoDB |
| ODM | Mongoose 8 |
| Authentication | JSON Web Token |
| Password Security | bcrypt |
| Caching | NodeCache |
| Event Handling | Node.js EventEmitter |
| API Testing | Postman / curl |
| Version Control | Git and GitHub |

---

## 3. System Architecture

MediSlot follows a client-server architecture.

### Architecture Flow

1. The user interacts with the React frontend.
2. The frontend sends HTTP requests to the Express backend.
3. Authentication middleware verifies the JWT token.
4. Authorization middleware checks the user's role.
5. Backend routes process the request.
6. Mongoose communicates with MongoDB.
7. The backend returns a JSON response to the frontend.

### Project Structure

```text
itue301-exam-24DCS094-5CSE2-A/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointments.js
│   │   ├── auth.js
│   │   └── doctors.js
│   ├── utils/
│   │   ├── asyncHandler.js
│   │   ├── cache.js
│   │   └── constants.js
│   ├── fix-indexes.js
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── Icons.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

## 4. Installation and Execution

### Prerequisites

- Node.js and npm
- MongoDB running locally or a MongoDB Atlas connection
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/vyoma2006/itue301-exam-24DCS094-5CSE2-A.git

cd itue301-exam-24DCS094-5CSE2-A
```

### Step 2: Configure Backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Example configuration:

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secret_key
```

Replace the MongoDB URI and JWT secret with your own values.

Start the backend:

```bash
npm start
```

Backend URL:

`http://localhost:5001`

### Step 3: Configure Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Example configuration:

```env
VITE_API_URL=http://localhost:5001/api/v1
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

### Step 4: Seed the Database

From the backend directory:

```bash
node seed.js
```

This inserts the initial user and doctor records into MongoDB.

---

## 5. Authentication and Authorization

MediSlot uses JSON Web Token (JWT) authentication to secure API endpoints.

### Authentication Process

1. A user registers or logs in.
2. The backend validates the credentials.
3. Passwords are compared using bcrypt.
4. A JWT token is generated after successful login.
5. The frontend stores the authentication information.
6. Protected API requests include the token in the Authorization header.
7. The backend verifies the token before allowing access.

JWT tokens are configured with a one-hour expiration.

### Role-Based Access Control

The application supports three roles:

| Role | Permissions |
|---|---|
| Patient | Book, view, and cancel own appointments |
| Doctor | View assigned appointments and update their status |
| Admin | Administrative account and role-level access |

Patient registration creates patient accounts. Doctor and admin accounts are provided through database seeding.

Protected routes prevent users from accessing pages that do not match their assigned roles.

---

## 6. REST API Documentation

Base URL:

`http://localhost:5001/api/v1`

### Authentication Routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a patient |
| POST | `/auth/login` | Public | Login |

### Doctor Routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/doctors` | Public | Get doctor listing |
| PATCH | `/doctors/:id` | Doctor | Update doctor availability |

### Appointment Routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/appointments` | Patient | Book an appointment |
| GET | `/appointments/my` | Patient | Get patient's appointments |
| GET | `/appointments/doctor` | Doctor | Get doctor's appointments |
| PATCH | `/appointments/:id/cancel` | Appointment owner | Cancel an appointment |
| PATCH | `/appointments/:id/status` | Doctor | Update appointment status |

### Important HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Bad request or validation error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict, such as duplicate appointment |
| 500 | Internal server error |

---

## 7. Richardson Maturity Model

MediSlot follows **Richardson Maturity Model Level 2**.

Level 2 focuses on using HTTP methods and status codes correctly while exposing resources through meaningful URLs.

### Implementation

- Resource-based URLs such as `/doctors` and `/appointments`
- GET for retrieving resources
- POST for creating resources
- PATCH for updating resources
- Appropriate HTTP status codes
- JSON request and response bodies

The application does not implement HATEOAS, so it does not reach Level 3.

---

## 8. Database Design

MediSlot uses MongoDB with Mongoose models.

### User Model

Stores user authentication and profile information.

Important fields include:

- Name
- Email
- Password
- Role

Passwords are stored as bcrypt hashes.

### Doctor Model

Stores doctor profile information.

Important fields include:

- Name
- Specialization
- Consultation fee
- Availability status
- Associated user account where applicable

### Appointment Model

Stores appointment details.

Important fields include:

- Patient ID
- Doctor ID
- Appointment date
- Time slot
- Visit type
- Consultation fee
- Appointment status

### Appointment Status Flow

```text
Booked
  |
  v
Checked-in
  |
  v
In-consultation
  |
  v
Completed
```

Patients can cancel appointments while they are in the booked state.

---

## 9. Appointment Booking and Validation

The appointment booking process includes several validation checks.

- Required appointment fields are validated.
- The selected doctor must exist.
- The selected date and time slot must be valid.
- Unavailable doctors cannot receive new appointments.
- Duplicate active appointments for the same doctor, date, and time slot are prevented.
- Cancelled slots can be booked again.

### Appointment Time Slots

The application provides half-hour appointment slots between 09:00 and 12:30.

### Consultation Types

Two consultation types are supported:

1. In-person consultation
2. Video consultation

Video consultations receive a 20% discount on the consultation fee.

### Duplicate Booking Prevention

A unique partial MongoDB index is implemented on:

```javascript
{
  doctorId: 1,
  date: 1,
  timeSlot: 1
}
```

The partial index applies to active appointment statuses.

This ensures that two active appointments cannot occupy the same doctor's time slot, even if simultaneous requests reach the backend.

Duplicate-key errors are handled and returned as HTTP 409 Conflict.

---

## 10. Performance Optimization – Lazy Loading

Lazy loading is implemented using React's `lazy()` and `Suspense`.

The DoctorPanel component is imported dynamically:

```jsx
const DoctorPanel = lazy(
  () => import('./pages/DoctorPanel.jsx')
);
```

The component is wrapped inside Suspense:

```jsx
<Suspense fallback={<div>Loading doctor tools...</div>}>
  <DoctorPanel />
</Suspense>
```

### Benefits

- Reduces the initial JavaScript bundle.
- Loads the doctor dashboard only when required.
- Improves initial application loading.
- Separates the doctor dashboard into an independent JavaScript chunk.

### Production Build Measurements

The following measurements were obtained from the production build after implementing lazy loading:

| Asset | Size | Gzipped |
|---|---:|---:|
| Main JavaScript bundle | 179.51 kB | 58.16 kB |
| DoctorPanel chunk | 4.54 kB | 1.69 kB |
| CSS bundle | 10.37 kB | 2.78 kB |

### Bundle Size Comparison

| Build | Main JavaScript Bundle |
|---|---:|
| Before lazy loading | Not measured |
| After lazy loading | 179.51 kB |

The DoctorPanel component is generated as a separate JavaScript chunk and is downloaded when the doctor route is opened.

---

## 11. API Caching Using NodeCache

MediSlot uses NodeCache to reduce repeated database queries for doctor information.

### Cache Configuration

- Cache library: NodeCache
- Cache duration: 60 seconds
- Cached resource: Doctor listing
- Cache identification: `X-Cache` response header

### Cache Working

**Cache MISS**

1. The client requests the doctor listing.
2. The backend checks the cache.
3. If the data is unavailable, MongoDB is queried.
4. The result is stored in the cache.
5. The response contains `X-Cache: MISS`.

**Cache HIT**

1. The client requests the doctor listing again.
2. The backend finds the data in the cache.
3. The cached response is returned without another database query.
4. The response contains `X-Cache: HIT`.

### Cache Invalidation

The doctor cache is invalidated when a doctor updates their availability.

This prevents outdated availability information from remaining in the cache after an update.

### Cache Performance Measurement

Cache performance was measured using `curl` requests against the local doctor listing API.

**Endpoint:** `GET /api/v1/doctors`

The `X-Cache` response header was used to identify cache hits and misses.

| Run | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 59.598 | 2.131 |
| 2 | 80.250 | 2.198 |
| 3 | 91.040 | 1.506 |
| **Average** | **76.963** | **1.945** |

### Average Response Time

- Cache MISS: **76.963 ms**
- Cache HIT: **1.945 ms**

The measurements show that cached responses were significantly faster than requests requiring database retrieval.

The cache uses a 60-second TTL and returns `X-Cache: MISS` when data is fetched and cached, and `X-Cache: HIT` when cached data is served.

*Note: These are local development measurements. Response times may vary depending on the machine, database, and system load.*

---

## 12. Event-Driven Architecture – Appointment Reminder

MediSlot uses Node.js EventEmitter to implement event-driven processing.

When an appointment is successfully created, the backend emits an `appointmentCreated` event.

### Working

1. Patient books an appointment.
2. The appointment is saved in MongoDB.
3. The backend emits the appointment-created event.
4. A listener receives the event.
5. The listener simulates a reminder process after a short delay.
6. The reminder completion is logged in the terminal.

### Benefits

- Separates appointment creation from reminder processing.
- Avoids blocking the main request.
- Demonstrates event-driven architecture.
- Makes future integration with notification services easier.

**Note:** The current implementation simulates reminder processing. It does not send actual SMS or email notifications.

---

## 13. Error Handling and Middleware

MediSlot uses centralized middleware for request processing and error handling.

### Middleware Components

| Middleware | Responsibility |
|---|---|
| authGuard.js | Verifies JWT authentication |
| authorize.js | Checks user roles |
| validateAppointment.js | Validates appointment data |
| requestLogger.js | Logs incoming requests |
| errorHandler.js | Handles application errors |
| asyncHandler.js | Forwards asynchronous errors |

### Error Handling Flow

```text
Client Request
      |
      v
Authentication
      |
      v
Authorization
      |
      v
Route Validation
      |
      v
Controller Logic
      |
      v
Database Operation
      |
      v
Response / Central Error Handler
```

Centralized error handling provides consistent API responses and prevents repetitive error-handling code across routes.

---

## 14. Scalability Analysis

The current application is suitable for a small-scale appointment booking system. For a larger deployment, the following improvements can be implemented.

### 1. Distributed Caching

**Current implementation:** NodeCache stores data in the memory of a single backend instance.

**Limitation:** Multiple backend instances would maintain separate caches.

**Improvement:** Redis can be used as a centralized distributed cache shared across backend instances.

### 2. Distributed Event Processing

**Current implementation:** Node.js EventEmitter handles appointment reminder events within the application process.

**Limitation:** Events are not persistent and may be lost if the server stops.

**Improvement:** A message queue such as RabbitMQ, BullMQ, or AWS SQS can provide durable event processing.

### 3. Database Scaling

**Current implementation:** MongoDB stores users, doctors, and appointments.

**Improvement:**

- Add appropriate database indexes.
- Use MongoDB replication for availability.
- Consider sharding for very large datasets.
- Optimize frequently executed queries.

### 4. Backend Scaling

**Current implementation:** The Express backend serves API requests independently of the frontend.

**Improvement:**

- Deploy multiple backend instances.
- Use a load balancer.
- Keep application instances stateless.
- Use centralized authentication and caching infrastructure.

### Scalability Summary

| Component | Current Implementation | Scalable Alternative |
|---|---|---|
| Cache | NodeCache | Redis |
| Event processing | EventEmitter | RabbitMQ / BullMQ / SQS |
| Database | MongoDB | MongoDB replica set / sharding |
| Backend | Express server | Multiple instances with load balancer |

---

## 15. Screenshots and Evidence

The following screenshots can be included as evidence of the application's implementation.

| No. | Screenshot | Description |
|---|---|---|
| 1 | Patient Appointment Dashboard | Displays appointment cards, status badges, and filters |
| 2 | Successful Appointment Booking | Postman response showing HTTP 201 |
| 3 | Duplicate Appointment Prevention | Postman response showing HTTP 409 |
| 4 | Production Build Output | Shows the separate DoctorPanel chunk |
| 5 | Doctor Dashboard | Demonstrates the doctor interface |
| 6 | Cache MISS | Response with `X-Cache: MISS` |
| 7 | Cache HIT | Response with `X-Cache: HIT` |
| 8 | Reminder Event Log | Terminal output showing reminder completion |
| 9 | MongoDB Appointment Record | Saved appointment document |
| 10 | Error Handling | Example validation or authorization error response |

Screenshots should be inserted below the relevant descriptions in the final PDF report.

---

## 16. Limitations and Future Enhancements

Although MediSlot implements the core appointment booking workflow, several improvements can be made:

- Real email and SMS notifications.
- Payment gateway integration.
- Password reset functionality.
- Doctor profile management.
- Appointment rescheduling.
- Calendar integration.
- Redis-based distributed caching.
- Durable background job processing.
- Automated unit and integration testing.
- Deployment with production monitoring.

---

## 17. Conclusion

MediSlot demonstrates the development of a full-stack web application using React.js, Node.js, Express.js, and MongoDB.

The project implements authentication, role-based authorization, RESTful APIs, appointment management, database-level duplicate prevention, caching, lazy loading, event-driven processing, and centralized error handling.

The project also demonstrates important software engineering concepts such as modular architecture, API design, performance optimization, and scalability planning.

Through this implementation, practical knowledge of frontend development, backend development, database integration, API security, and performance optimization has been applied to a real-world doctor appointment booking scenario.

---

## 18. Repository

**GitHub Repository:**

https://github.com/vyoma2006/itue301-exam-24DCS094-5CSE2-A

**Project:** MediSlot – Doctor Appointment Booking System

**End of Documentation**
