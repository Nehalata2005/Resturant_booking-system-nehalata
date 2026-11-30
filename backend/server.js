require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const Table = require('./models/Table');
const Booking = require('./models/Booking');
const { seedTables, RESTAURANTS } = require('./seed');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Serve admin panel statically
app.use('/admin', express.static(path.join(__dirname, '../admin')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    dbName: process.env.DB_NAME,
  });
});

// List all restaurants
app.get('/api/restaurants', (req, res) => {
  res.json({ success: true, restaurants: RESTAURANTS });
});

const ADMIN_ACCOUNTS = [
  {
    id: process.env.DEFAULT_ADMIN_ID || 'admin@admin.com',
    password: process.env.DEFAULT_ADMIN_PASS || 'admin123',
    name: 'Super Admin (All Restaurants)',
    restaurantId: 'all',
    restaurantName: 'All Restaurants',
  },
  {
    id: 'courtyard@admin.com',
    password: 'courtyard123',
    name: "Neha's Royal Courtyard Admin",
    restaurantId: 'royal-courtyard',
    restaurantName: "Neha's Royal Courtyard",
  },
  {
    id: 'rooftop@admin.com',
    password: 'rooftop123',
    name: "Neha's Rooftop Bistro Admin",
    restaurantId: 'rooftop-bistro',
    restaurantName: "Neha's Rooftop Bistro",
  },
  {
    id: 'coastal@admin.com',
    password: 'coastal123',
    name: "Neha's Coastal Lounge Admin",
    restaurantId: 'coastal-lounge',
    restaurantName: "Neha's Coastal Lounge",
  },
];

// Admin auth (per-restaurant & super admin)
app.post('/api/auth/login', (req, res) => {
  const { id, password, role } = req.body || {};

  if (role === 'admin') {
    const match = ADMIN_ACCOUNTS.find(
      (a) => a.id === String(id || '').trim().toLowerCase() && a.password === password
    );
    if (match) {
      return res.json({
        success: true,
        user: {
          id: match.id,
          role: 'admin',
          name: match.name,
          restaurantId: match.restaurantId,
          restaurantName: match.restaurantName,
        },
      });
    }
    return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
  }

  return res.json({
    success: true,
    user: { id: id || 'guest', role: 'user', name: 'Guest' },
  });
});

// Get tables with real-time slot availability
app.get('/api/tables', async (req, res) => {
  try {
    const { restaurantId, date, timeSlot, zone } = req.query;
    const filter = {};
    if (restaurantId && restaurantId !== 'all') filter.restaurantId = restaurantId;
    if (zone && zone !== 'All') filter.zone = zone;

    const tables = await Table.find(filter)
      .sort({ restaurantId: 1, zone: 1, tableNumber: 1 })
      .lean();

    let bookedMap = new Map();
    if (date && timeSlot) {
      const bookingFilter = {
        date,
        timeSlot,
        status: { $in: ['confirmed', 'seated'] },
      };
      if (restaurantId && restaurantId !== 'all') {
        bookingFilter.restaurantId = restaurantId;
      }
      const bookings = await Booking.find(bookingFilter).lean();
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
    const rest = RESTAURANTS.find((r) => r.id === req.body.restaurantId) || RESTAURANTS[0];
    const table = await Table.create({
      ...req.body,
      restaurantId: rest.id,
      restaurantName: rest.name,
    });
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

    if (!tableId || !customerName || !customerEmail || !customerPhone || !guests || !date || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: 'Name, Gmail, phone, table, date, and time slot are required',
      });
    }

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
      restaurantId: table.restaurantId,
      restaurantName: table.restaurantName,
      tableId: table._id,
      tableNumber: table.tableNumber,
      zone: table.zone,
      customerName: customerName.trim(),
      customerEmail: customerEmail.toLowerCase().trim(),
      customerPhone: customerPhone.trim(),
      guests,
      date,
      timeSlot,
      specialRequests: specialRequests || '',
      status: 'confirmed',
    });

    res.status(201).json({ success: true, booking });
  } catch (err) {
    console.error('POST /api/bookings error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// List bookings (filter by Gmail, restaurantId, date, status)
app.get('/api/bookings', async (req, res) => {
  try {
    const { email, restaurantId, date, status } = req.query;
    const filter = {};
    if (email) filter.customerEmail = email.toLowerCase().trim();
    if (restaurantId && restaurantId !== 'all') filter.restaurantId = restaurantId;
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

// Admin stats (supports ?restaurantId=...)
app.get('/api/stats', async (req, res) => {
  try {
    const { restaurantId } = req.query;
    const today = new Date().toISOString().slice(0, 10);
    const baseFilter =
      restaurantId && restaurantId !== 'all' ? { restaurantId } : {};

    const [totalTables, totalBookings, todayBookings, confirmedBookings, seatedBookings] =
      await Promise.all([
        Table.countDocuments(baseFilter),
        Booking.countDocuments(baseFilter),
        Booking.countDocuments({ ...baseFilter, date: today, status: { $ne: 'cancelled' } }),
        Booking.countDocuments({ ...baseFilter, status: 'confirmed' }),
        Booking.countDocuments({ ...baseFilter, status: 'seated' }),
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
      dbName: process.env.DB_NAME || 'restaurant_booking',
    });
    console.log(`Connected to MongoDB (db: ${process.env.DB_NAME || 'restaurant_booking'})`);
    await seedTables();
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
