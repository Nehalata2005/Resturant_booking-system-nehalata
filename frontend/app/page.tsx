'use client';

import React, { useCallback, useEffect, useState } from 'react';
import AirbnbBookingFlow from '@/components/AirbnbBookingFlow';
import {
  GALLERY_IMAGES,
  MENU_ITEMS,
  MenuItem,
  REVIEWS,
} from '@/data/restaurantData';
import { BookingItem, TableItem } from '@/types/restaurant';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

const TIME_SLOTS = [
  '12:00 PM',
  '01:30 PM',
  '06:00 PM',
  '07:30 PM',
  '09:00 PM',
];

const MENU_CATEGORIES: Array<'All' | MenuItem['category']> = [
  'All',
  'Starters',
  'Mains',
  'Signatures',
  'Desserts & Drinks',
];

export default function HomePage() {
  const [today, setToday] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('07:30 PM');
  const [partySize, setPartySize] = useState(2);

  // Mode: 'landing' (1st page with all restaurant details & menu) vs 'booking' (Airbnb-style flow)
  const [mode, setMode] = useState<'landing' | 'booking'>('landing');
  const [menuCategory, setMenuCategory] = useState<'All' | MenuItem['category']>('All');

  const [tables, setTables] = useState<TableItem[]>([]);
  const [loadingTables, setLoadingTables] = useState(true);

  // My Bookings Modal
  const [showBookingsModal, setShowBookingsModal] = useState(false);
  const [lookupEmail, setLookupEmail] = useState('');
  const [myBookings, setMyBookings] = useState<BookingItem[]>([]);

  useEffect(() => {
    const t = new Date().toISOString().slice(0, 10);
    setToday(t);
    setDate(t);
  }, []);

  const fetchTables = useCallback(async () => {
    if (!date) return;
    setLoadingTables(true);
    try {
      const res = await fetch(
        `${API_BASE}/api/tables?date=${encodeURIComponent(
          date
        )}&timeSlot=${encodeURIComponent(timeSlot)}`
      );
      const data = await res.json();
      if (data.success) {
        setTables(data.tables);
      }
    } catch (e) {
      console.error('Error fetching tables:', e);
    } finally {
      setLoadingTables(false);
    }
  }, [date, timeSlot]);

  useEffect(() => {
    if (date) fetchTables();
  }, [date, fetchTables]);

  const loadMyBookings = async (emailOverride?: string) => {
    const emailToQuery = emailOverride ?? lookupEmail;
    const url = emailToQuery.trim()
      ? `${API_BASE}/api/bookings?email=${encodeURIComponent(emailToQuery.trim())}`
      : `${API_BASE}/api/bookings`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.success) {
      setMyBookings(data.bookings);
    }
  };

  const handleCancelBooking = async (id: string) => {
    await fetch(`${API_BASE}/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled' }),
    });
    loadMyBookings();
    fetchTables();
  };

  const startBooking = () => {
    setMode('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredMenu =
    menuCategory === 'All'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === menuCategory);

  return (
    <div className="min-h-screen bg-white text-stone-900">
      {/* Top Navbar — matching technorapideone clean white style */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMode('landing')}
            className="font-serif text-2xl tracking-tight text-stone-900 cursor-pointer"
          >
            neha&apos;s restaurant
          </button>

          {mode === 'landing' && (
            <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-stone-600">
              <a href="#overview" className="hover:text-stone-950 transition">
                Overview
              </a>
              <a href="#gallery" className="hover:text-stone-950 transition">
                Gallery
              </a>
              <a href="#zones" className="hover:text-stone-950 transition">
                Dining Zones
              </a>
              <a href="#menu" className="hover:text-stone-950 transition">
                Menu
              </a>
              <a href="#reviews" className="hover:text-stone-950 transition">
                Reviews
              </a>
            </nav>
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setShowBookingsModal(true);
                loadMyBookings();
              }}
              className="px-3.5 py-1.5 rounded-full border border-stone-200 hover:border-stone-300 text-xs font-semibold text-stone-700 transition cursor-pointer"
            >
              My Bookings
            </button>

            <button
              type="button"
              onClick={startBooking}
              className="px-4 py-1.5 rounded-full bg-[#C85A32] hover:bg-[#B24B26] text-white text-xs font-semibold transition cursor-pointer"
            >
              Book Now →
            </button>
          </div>
        </div>
      </header>

      {mode === 'booking' ? (
        <main className="bg-[#FAF7F2]/60 min-h-[calc(100vh-4rem)]">
          <AirbnbBookingFlow
            apiBase={API_BASE}
            tables={tables}
            loadingTables={loadingTables}
            date={date}
            onChangeDate={setDate}
            timeSlot={timeSlot}
            onChangeTimeSlot={setTimeSlot}
            partySize={partySize}
            onChangePartySize={setPartySize}
            today={today}
            timeSlots={TIME_SLOTS}
            onBackHome={() => setMode('landing')}
            onBookingSuccess={() => fetchTables()}
          />
        </main>
      ) : (
        <main>
          {/* Hero Section — Warm Cream Editorial Backdrop */}
          <section
            id="overview"
            className="bg-gradient-to-b from-[#FAF7F2] via-[#FAF7F2]/70 to-white pt-16 pb-12 px-4 sm:px-8 border-b border-stone-100"
          >
            <div className="max-w-4xl mx-auto text-center">
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[#C85A32] mb-4">
                Fine Dining • Rooftop Lounge • Private Cabins
              </span>
              <h1 className="font-serif text-5xl sm:text-7xl leading-[1.04] tracking-tight text-stone-900 mb-5">
                A refined dining experience, reserved your way.
              </h1>
              <p className="text-sm sm:text-base text-stone-600 max-w-2xl mx-auto mb-8 leading-relaxed">
                Welcome to <strong>Neha&apos;s Restaurant</strong>. Savor
                wood-fired classics, artisanal Indian signatures, and curated
                cocktails across four distinct seating zones — with live
                floor-plan selection.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
                <button
                  type="button"
                  onClick={startBooking}
                  className="px-7 py-3 rounded-full bg-[#C85A32] hover:bg-[#B24B26] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
                >
                  Book Now →
                </button>
                <a
                  href="#menu"
                  className="px-7 py-3 rounded-full bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 text-sm font-semibold transition"
                >
                  Explore Menu
                </a>
              </div>

              {/* Airbnb-Style Floating Reservation Pill Bar */}
              <div className="max-w-3xl mx-auto bg-white border border-stone-200 rounded-full p-2 shadow-md flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="flex-1 px-4 py-1.5 text-left border-b sm:border-b-0 sm:border-r border-stone-200">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">
                    Date
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full text-xs font-semibold text-stone-900 bg-transparent focus:outline-none"
                  />
                </div>

                <div className="flex-1 px-4 py-1.5 text-left border-b sm:border-b-0 sm:border-r border-stone-200">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">
                    Time Slot
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full text-xs font-semibold text-stone-900 bg-transparent focus:outline-none"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1 px-4 py-1.5 text-left">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">
                    Guests
                  </label>
                  <select
                    value={partySize}
                    onChange={(e) => setPartySize(Number(e.target.value))}
                    className="w-full text-xs font-semibold text-stone-900 bg-transparent focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={startBooking}
                  className="px-6 py-3 rounded-full bg-[#C85A32] hover:bg-[#B24B26] text-white text-xs font-bold transition cursor-pointer whitespace-nowrap"
                >
                  Book Now
                </button>
              </div>
            </div>
          </section>

          {/* Airbnb-Style 5-Photo Editorial Gallery */}
          <section id="gallery" className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
            <div className="flex items-end justify-between mb-6">
              <div>
                <h2 className="font-serif text-3xl sm:text-4xl text-stone-900">
                  Inside Neha&apos;s Restaurant
                </h2>
                <p className="text-sm text-stone-500 mt-1">
                  Four thoughtfully designed spaces for every occasion
                </p>
              </div>
              <button
                type="button"
                onClick={startBooking}
                className="hidden sm:inline-flex text-xs font-semibold text-[#C85A32] hover:underline cursor-pointer"
              >
                Reserve a table →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-3xl overflow-hidden">
              <div className="md:col-span-2 md:row-span-2 relative group h-72 md:h-[420px] overflow-hidden bg-stone-100">
                <img
                  src={GALLERY_IMAGES[0].src}
                  alt={GALLERY_IMAGES[0].alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute bottom-3 left-3 bg-white/95 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-stone-900 shadow-sm">
                  {GALLERY_IMAGES[0].label}
                </span>
              </div>

              {GALLERY_IMAGES.slice(1).map((img) => (
                <div
                  key={img.label}
                  className="relative group h-48 md:h-[204px] overflow-hidden bg-stone-100"
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute bottom-3 left-3 bg-white/95 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-stone-900 shadow-sm">
                    {img.label}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Dining Zones Overview */}
          <section
            id="zones"
            className="bg-[#FAF7F2] border-y border-stone-200/80 py-14 px-4 sm:px-8"
          >
            <div className="max-w-7xl mx-auto">
              <div className="max-w-2xl mb-8">
                <h2 className="font-serif text-3xl sm:text-4xl text-stone-900">
                  Ergonomic Seating Across 4 Zones
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  Pick your exact table on our interactive floor plan when you
                  book.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: 'Main Dining',
                    tables: '6 Tables • 2–8 Guests',
                    desc: 'Warm chandelier ambiance, plush corner booths, and open-kitchen energy.',
                  },
                  {
                    title: 'Window & Patio',
                    tables: '4 Tables • 2–6 Guests',
                    desc: 'Floor-to-ceiling sunlit glass and fairy-lit garden pergola seating.',
                  },
                  {
                    title: 'Rooftop Lounge',
                    tables: '4 Tables • 2–6 Guests',
                    desc: 'Open-air city skyline views, fire-pit seating, and craft cocktail bar.',
                  },
                  {
                    title: 'VIP Cabins',
                    tables: '3 Suites • 4–10 Guests',
                    desc: 'Soundproof private dining rooms with curtains and dedicated butler.',
                  },
                ].map((z) => (
                  <div
                    key={z.title}
                    className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <span className="text-[11px] font-semibold text-[#C85A32] uppercase tracking-wider">
                        {z.tables}
                      </span>
                      <h3 className="font-serif text-2xl text-stone-900 mt-1 mb-2">
                        {z.title}
                      </h3>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        {z.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={startBooking}
                      className="mt-5 text-left text-xs font-semibold text-stone-900 hover:text-[#C85A32] cursor-pointer"
                    >
                      Book in {z.title} →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Full Curated Menu */}
          <section id="menu" className="max-w-7xl mx-auto px-4 sm:px-8 py-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-serif text-4xl text-stone-900">
                  Our Curated Menu
                </h2>
                <p className="text-sm text-stone-500 mt-1">
                  Seasonal ingredients, wood-fired precision, and timeless
                  Indian &amp; European flavors
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {MENU_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMenuCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      menuCategory === cat
                        ? 'bg-[#C85A32] border-[#C85A32] text-white'
                        : 'bg-white border-stone-200 text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredMenu.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-stone-200 rounded-2xl p-5 flex justify-between gap-4 hover:border-stone-300 transition"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-stone-900 text-base">
                        {item.name}
                      </h3>
                      {item.tag && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-stone-200 text-[#C85A32]">
                          {item.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-500 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <span className="font-serif text-xl text-stone-900 whitespace-nowrap">
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Reviews & CTA */}
          <section
            id="reviews"
            className="bg-[#FAF7F2] border-t border-stone-200/80 py-14 px-4 sm:px-8"
          >
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
                {REVIEWS.map((r) => (
                  <div
                    key={r.name}
                    className="bg-white border border-stone-200 rounded-2xl p-6"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-sm text-stone-900">
                        {r.name}
                      </span>
                      <span className="text-xs font-bold text-[#C85A32]">
                        ★ {r.rating}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      &ldquo;{r.text}&rdquo;
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-stone-200 rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h2 className="font-serif text-3xl sm:text-4xl text-stone-900">
                    Ready for an unforgettable evening?
                  </h2>
                  <p className="text-sm text-stone-500 mt-1">
                    Open Daily: 12:00 PM – 11:30 PM • Instant Table Confirmation
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startBooking}
                  className="px-8 py-3.5 rounded-full bg-[#C85A32] hover:bg-[#B24B26] text-white text-sm font-semibold transition cursor-pointer whitespace-nowrap"
                >
                  Book Now →
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* My Bookings Modal */}
      {showBookingsModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-3xl p-6 w-full max-w-2xl max-h-[85vh] flex flex-col shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-2xl text-stone-900">
                My Reservations
              </h3>
              <button
                type="button"
                onClick={() => setShowBookingsModal(false)}
                className="text-stone-400 hover:text-stone-900 text-sm cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="flex gap-2 mb-4">
              <input
                type="email"
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
                placeholder="Filter by email (leave empty to view all)"
                className="flex-1 px-3.5 py-2 rounded-full bg-[#FAF7F2] border border-stone-200 text-sm text-stone-900"
              />
              <button
                type="button"
                onClick={() => loadMyBookings()}
                className="px-5 py-2 rounded-full bg-[#C85A32] text-white text-xs font-semibold cursor-pointer"
              >
                Search
              </button>
            </div>

            <div className="overflow-y-auto space-y-2.5 flex-1">
              {myBookings.length === 0 ? (
                <p className="text-center text-stone-500 text-sm py-8">
                  No reservations found.
                </p>
              ) : (
                myBookings.map((b) => (
                  <div
                    key={b._id}
                    className="bg-[#FAF7F2] border border-stone-200 rounded-2xl p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#C85A32] text-sm">
                          {b.bookingCode}
                        </span>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-stone-200 text-stone-700 capitalize font-semibold">
                          {b.status}
                        </span>
                      </div>
                      <p className="text-xs text-stone-700 mt-1">
                        Table <strong>{b.tableNumber}</strong> ({b.zone}) •{' '}
                        {b.date} at {b.timeSlot} • {b.guests} guests
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {b.customerName} ({b.customerEmail})
                      </p>
                    </div>
                    {b.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => handleCancelBooking(b._id)}
                        className="px-3.5 py-1.5 rounded-full bg-red-50 text-red-600 border border-red-200 text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
