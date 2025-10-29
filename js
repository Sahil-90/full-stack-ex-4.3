// bookingSystem.js
const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json());

// 🎟️ In-memory seat data
let seats = [];
const TOTAL_SEATS = 10; // you can change this number

// Initialize seats
for (let i = 1; i <= TOTAL_SEATS; i++) {
  seats.push({
    id: i,
    status: "available", // available | locked | booked
    lockedBy: null,
    lockExpiry: null,
  });
}

// Helper: clear expired locks automatically
function clearExpiredLocks() {
  const now = Date.now();
  seats.forEach((seat) => {
    if (seat.status === "locked" && seat.lockExpiry && now > seat.lockExpiry) {
      seat.status = "available";
      seat.lockedBy = null;
      seat.lockExpiry = null;
    }
  });
}

// 📜 GET - View all seats
app.get("/seats", (req, res) => {
  clearExpiredLocks();
  res.json(seats);
});

// 🔒 POST - Lock a seat
app.post("/lock/:id", (req, res) => {
  clearExpiredLocks();
  const seatId = parseInt(req.params.id);
  const { user } = req.body;

  const seat = seats.find((s) => s.id === seatId);
  if (!seat) return res.status(404).json({ message: "Seat not found" });

  if (seat.status === "booked")
    return res.status(400).json({ message: "Seat already booked" });

  if (seat.status === "locked")
    return res
      .status(400)
      .json({ message: "Seat already locked by another user" });

  // Lock seat for user
  seat.status = "locked";
  seat.lockedBy = user;
  seat.lockExpiry = Date.now() + 60000; // lock expires after 1 minute

  res.json({
    message: `Seat ${seatId} locked for user ${user} for 1 minute`,
    seat,
  });
});

// ✅ POST - Confirm booking
app.post("/confirm/:id", (req, res) => {
  clearExpiredLocks();
  const seatId = parseInt(req.params.id);
  const { user } = req.body;

  const seat = seats.find((s) => s.id === seatId);
  if (!seat) return res.status(404).json({ message: "Seat not found" });

  if (seat.status === "booked")
    return res.status(400).json({ message: "Seat already booked" });

  if (seat.status !== "locked" || seat.lockedBy !== user)
    return res
      .status(400)
      .json({ message: "Seat not locked by this user or lock expired" });

  // Confirm booking
  seat.status = "booked";
  seat.lockedBy = null;
  seat.lockExpiry = null;

  res.json({ message: `Seat ${seatId} booked successfully by ${user}`, seat });
});

// 🚀 Start server
app.listen(PORT, () => {
  console.log(`🎫 Ticket Booking System running at http://localhost:${PORT}`);
});
