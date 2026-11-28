require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const Table = require('./models/Table');
const Booking = require('./models/Booking');
const Otp = require('./models/Otp');
const { seedTables } = require('./seed');
const { sendOtpEmail, sendBookingConfirmationEmail } = require('./utils/mailer');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Serve admin panel statically as well for convenience
app.use('/admin', express.static(path.join(__dirname, '../admin')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    dbName: process.env.DB_NAME,
  });
});

// Simple default ID & password auth for User & Admin
app.post('/api/auth/login', (req, res) => {
  const { id, password, role } = req.body || {};

  if (role === 'admin') {
    if (id === process.env.DEFAULT_ADMIN_ID && password === process.env.DEFAULT_ADMIN_PASS) {
      return res.json({
        success: true,
        user: { id, role: 'admin', name: 'NehuRest Admin' },
      });
    }
    return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
  }

  if (id === process.env.DEFAULT_USER_ID && password === process.env.DEFAULT_USER_PASS) {
    return res.json({
      success: true,
      user: { id, role: 'user', name: 'NehuRest Guest' },
    });
  }
  return res.status(401).json({ success: false, message: 'Invalid user credentials' });
});

// Get all tables with real-time slot availability
app.get('/api/tables', async (req, res) => {
  try {
    const { date, timeSlot, zone } = req.query;
    const filter = {};
    if (zone && zone !== 'All') filter.zone = zone;

    const tables = await Table.find(filter).sort({ zone: 1, tableNumber: 1 }).lean();

    let bookedMap = new Map();
    if (date && timeSlot) {
      const bookings = await Booking.find({
        date,
        timeSlot,
        status: { $in: ['confirmed', 'seated'] },
      }).lean();

      for (const b of bookings) {
        bookedMap.set(String(b.tableId), b);
      }
    }

    const enriched = tables.map((t) => {
      const activeBooking = bookedMap.get(String(t._id)) || null;
      return {
        ...t,
        isBooked: Boolean(activeBooking),
        activeBooking: activeBooking
          ? {
              bookingCode: activeBooking.bookingCode,
              customerName: activeBooking.customerName,
              guests: activeBooking.guests,
              status: activeBooking.status,
            }
          : null,
      };
    });

    res.json({ success: true, tables: enriched });
  } catch (err) {
    console.error('GET /api/tables error:', err);
    res.status(500).json({ success: false, message: 'Failed to load tables' });
  }
});

// Admin: create table
app.post('/api/tables', async (req, res) => {
  try {
    const table = await Table.create(req.body);
    res.status(201).json({ success: true, table });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Admin: update table
app.patch('/api/tables/:id', async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!table) return res.status(404).json({ success: false, message: 'Table not found' });
    res.json({ success: true, table });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Admin: delete table
app.delete('/api/tables/:id', async (req, res) => {
  try {
    await Table.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Send Email OTP
app.post('/api/otp/send', async (req, res) => {
  try {
    const { email, customerName } = req.body || {};
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Valid email is required' });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await Otp.deleteMany({ email: email.toLowerCase().trim() });
    await Otp.create({ email: email.toLowerCase().trim(), code, expiresAt });

    await sendOtpEmail(email.trim(), code, customerName || 'Guest');

    res.json({ success: true, message: `OTP sent to ${email}` });
  } catch (err) {
    console.error('POST /api/otp/send error:', err);
    res.status(500).json({
      success: false,
      message: `Failed to send OTP email: ${err.message}`,
    });
  }
});

// Verify Email OTP
app.post('/api/otp/verify', async (req, res) => {
  try {
    const { email, code } = req.body || {};
    if (!email || !code) {
      return res.status(400).json({ success: false, message: 'Email and OTP code are required' });
    }

    const record = await Otp.findOne({
      email: email.toLowerCase().trim(),
      code: String(code).trim(),
    });

    if (!record) {
      return res.status(400).json({ success: false, message: 'Invalid OTP code' });
    }
    if (record.expiresAt < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP has expired' });
    }

    record.verified = true;
    await record.save();

    res.json({ success: true, message: 'Email verified successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create Booking (direct booking, no OTP required)
app.post('/api/bookings', async (req, res) => {
  try {
    const {
      tableId,
      customerName,
      customerEmail,
      customerPhone,
      guests,
      date,
      timeSlot,
      specialRequests,
    } = req.body || {};

    if (!tableId || !customerName || !customerPhone || !guests || !date || !timeSlot) {
      return res.status(400).json({ success: false, message: 'Name, phone, table, date, and time slot are required' });
    }

    const emailToSave = (customerEmail && customerEmail.trim()) || 'guest@nehasrestaurant.com';

    const table = await Table.findById(tableId);
    if (!table) return res.status(404).json({ success: false, message: 'Table not found' });
    if (table.status === 'maintenance') {
      return res.status(400).json({ success: false, message: 'Table is under maintenance' });
    }
    if (guests > table.capacity) {
      return res.status(400).json({
        success: false,
        message: `Table ${table.tableNumber} accommodates up to ${table.capacity} guests`,
      });
    }

    const conflict = await Booking.findOne({
      tableId: table._id,
      date,
      timeSlot,
      status: { $in: ['confirmed', 'seated'] },
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: `Table ${table.tableNumber} is already reserved for ${date} at ${timeSlot}`,
      });
    }

    const bookingCode = `NR-${Math.random().toString(36).substring(2, 6).toUpperCase()}${Math.floor(
      10 + Math.random() * 89
    )}`;

    const booking = await Booking.create({
      bookingCode,
      tableId: table._id,
      tableNumber: table.tableNumber,
      zone: table.zone,
      customerName,
      customerEmail: emailToSave.toLowerCase().trim(),
      customerPhone,
      guests,
      date,
      timeSlot,
      specialRequests: specialRequests || '',
      status: 'confirmed',
      otpVerified: false,
    });

    res.status(201).json({ success: true, booking });
  } catch (err) {
    console.error('POST /api/bookings error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// List bookings
app.get('/api/bookings', async (req, res) => {
  try {
    const { email, date, status } = req.query;
    const filter = {};
    if (email) filter.customerEmail = email.toLowerCase().trim();
    if (date) filter.date = date;
    if (status && status !== 'all') filter.status = status;

    const bookings = await Booking.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update booking status
app.patch('/api/bookings/:id', async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, booking });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Delete booking
app.delete('/api/bookings/:id', async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Admin stats
app.get('/api/stats', async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [totalTables, totalBookings, todayBookings, confirmedBookings, seatedBookings] =
      await Promise.all([
        Table.countDocuments(),
        Booking.countDocuments(),
        Booking.countDocuments({ date: today, status: { $ne: 'cancelled' } }),
        Booking.countDocuments({ status: 'confirmed' }),
        Booking.countDocuments({ status: 'seated' }),
      ]);

    res.json({
      success: true,
      stats: {
        totalTables,
        totalBookings,
        todayBookings,
        confirmedBookings,
        seatedBookings,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: process.env.DB_NAME || 'nehurest',
    });
    console.log(`Connected to MongoDB (db: ${process.env.DB_NAME || 'nehurest'})`);
    await seedTables();
    app.listen(PORT, () => {
      console.log(`NehuRest Backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
