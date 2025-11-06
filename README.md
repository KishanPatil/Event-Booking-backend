
# 🎯 Event Booking Backend (Node.js + Express + MongoDB + Socket.IO)

This is the **backend service** for the Event Booking System.  
It provides **secure APIs** for authentication, event management, ticket reservation, payment confirmation, and real-time booking updates using **Socket.IO**.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-------------|
| **Runtime** | Node.js (v18+) |
| **Framework** | Express.js |
| **Database** | MongoDB with Mongoose |
| **Authentication** | JWT (JSON Web Token) |
| **Real-time Updates** | Socket.IO |
| **Environment Management** | dotenv |
| **Request Handling** | axios / fetch (used by frontend) |
| **Middleware** | Custom auth middleware with role-based access |

---

## 🧩 Project Structure

```

backend/
│
├── controllers/
│   └── eventController.js        # Handles event logic (get, reserve, confirm)
│
├── middleware/
│   └── authMiddleware.js         # JWT verification & role checks
│
├── models/
│   ├── eventModel.js             # Event schema
│   └── ticketModel.js            # Ticket schema
│
├── routes/
│   └── eventRoutes.js            # Event endpoints
│
├── services/
│   └── eventService.js           # Business logic for reservations, payments
│
├── utils/
│   └── socket.js                 # Socket.IO initialization
│
├── app.js                        # Express app setup
├── server.js                     # Entry point + Socket.IO + DB connection
├── .env                          # Environment variables
├── package.json
└── README.md

````

---

## ⚙️ Installation and Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/KishanPatil/Event-Booking-backend.git
cd Event-Booking-backend
````

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Create a `.env` file

Example configuration:

```bash
PORT=4000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/eventdb
JWT_SECRET=mysecretkey
```

### 4️⃣ Start the server

Run using **nodemon** (recommended for dev):

```bash
npm run nodemon
```

Or manually:

```bash
npm start
```

Server runs at 👉 `http://localhost:4000`

---

## 🧠 API Overview

### 🧾 Base URL

```
http://localhost:4000/api
```

### 🔐 Authentication

| Method | Endpoint         | Description              |
| ------ | ---------------- | ------------------------ |
| `POST` | `/auth/login`    | Login user (returns JWT) |
| `POST` | `/auth/register` | Register new user        |

### 🎟 Event Routes

| Method | Endpoint                           | Description                          | Auth             |
| ------ | ---------------------------------- | ------------------------------------ | ---------------- |
| `GET`  | `/events`                          | Fetch all events                     | ✅                |
| `GET`  | `/events/:eventId`                 | Fetch event details                  | ✅                |
| `POST` | `/events/:eventId/reserve`         | Reserve a ticket for event           | ✅                |
| `POST` | `/events/confirm`                  | Confirm payment and finalize booking | ✅                |
| `GET`  | `/events/:eventId/recent-bookings` | Get recent bookings for manager      | ✅ (Manager Only) |

---

## 🧩 Event Flow

### 🪩 1. Fetch Events

Frontend fetches available events from:

```
GET /api/events
```

### 🪩 2. Reserve Ticket

When a user selects an event:

```
POST /api/events/:eventId/reserve
```

* Creates a temporary booking.
* Emits a **Socket event** to update availability in real time.

### 🪩 3. Confirm Ticket

After payment success:

```
POST /api/events/confirm
```

* Finalizes booking.
* Marks ticket as “confirmed”.
* Emits **Socket event** for live update.

---

## ⚡ Socket.IO Integration

### 🔧 Server Initialization — `utils/socket.js`

```js
const { Server } = require("socket.io");
let io;

exports.initSocket = (server) => {
  io = new Server(server, { cors: { origin: "*" } });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
    socket.on("joinEvent", (eventId) => socket.join(eventId));
  });
};

exports.emitEventUpdate = (eventId, data) => {
  if (io) io.to(eventId).emit("eventUpdate", data);
};
```

### 💬 Frontend Example

```js
import { io } from "socket.io-client";
const socket = io("http://localhost:4000");

socket.emit("joinEvent", eventId);
socket.on("eventUpdate", (data) => {
  console.log("Updated event info:", data);
});
```

---

## 🧱 MongoDB Models

### 🧩 Event Model

```js
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  name: String,
  date: Date,
  totalTickets: Number,
});

module.exports = mongoose.model("Event", eventSchema);
```

### 🎫 Ticket Model

```js
const ticketSchema = new mongoose.Schema({
  eventId: mongoose.Schema.Types.ObjectId,
  userId: mongoose.Schema.Types.ObjectId,
  status: { type: String, enum: ["available", "reserved", "confirmed"], default: "available" },
  reservedUntil: Date
});

module.exports = mongoose.model("Ticket", ticketSchema);
```

---

## 🧪 Testing

### Run server in dev mode:

```bash
npm run nodemon
```

### Check available routes:

Use **Postman** or **Thunder Client**:

* `GET http://localhost:4000/api/events`
* `POST http://localhost:4000/api/events/:eventId/reserve`

---

## 🧰 Key Dependencies

| Package      | Purpose                       |
| ------------ | ----------------------------- |
| express      | Web framework                 |
| mongoose     | MongoDB ORM                   |
| cors         | Enable CORS                   |
| dotenv       | Env variable loader           |
| jsonwebtoken | JWT-based authentication      |
| socket.io    | Real-time event communication |
| nodemon      | Auto-restart during dev       |

---

## 🧑‍💻 Author

**Kishan Patil**
Full Stack Developer (React + Node.js + AWS)
📧 [kishanpatil7704@gmail.com](mailto:kishanpatil7704@gmail.com)
🔗 [GitHub Profile](https://github.com/KishanPatil)

---

## 🧾 License

This project is licensed under the **ISC License**.

---

> 💡 **Tip:** Always start the backend before the frontend to ensure API and Socket.IO connections work properly.


