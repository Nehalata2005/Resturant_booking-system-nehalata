'use client';

import React, { useCallback, useEffect, useState } from 'react';
import AirbnbBookingFlow from '@/components/AirbnbBookingFlow';
import {
  MENU_ITEMS,
  MenuItem,
  RESTAURANTS,
  REVIEWS,
} from '@/data/restaurantData';
import { BookingItem, RestaurantInfo, TableItem } from '@/types/restaurant';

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

  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantInfo>(
    RESTAURANTS[0]
  );
  const [mode, setMode] = useState<'landing' | 'booking'>('landing');
  const [menuCategory, setMenuCategory] = useState<'All' | MenuItem['category']>('All');

  const [tables, setTables] = useState<TableItem[]>([]);
  const [loadingTables, setLoadingTables] = useState(true);

  // My Booking History by Gmail Modal
  const [showBookingsModal, setShowBookingsModal] = useState(false);
  const [lookupEmail, setLookupEmail] = useState('');
  const [historySearched, setHistorySearched] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState('');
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
        `${API_BASE}/api/tables?restaurantId=${encodeURIComponent(
          selectedRestaurant.id
        )}&date=${encodeURIComponent(date)}&timeSlot=${encodeURIComponent(
          timeSlot
        )}`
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
  }, [selectedRestaurant.id, date, timeSlot]);

  useEffect(() => {
    if (date) fetchTables();
  }, [date, fetchTables]);

  const loadMyBookings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setHistoryError('');
    if (!lookupEmail.trim() || !lookupEmail.includes('@')) {
      setHistoryError('Please enter your Gmail address to view your booking history.');
      return;
    }

    setLoadingHistory(true);
    try {
      const res = await fetch(
        `${API_BASE}/api/bookings?email=${encodeURIComponent(
          lookupEmail.trim().toLowerCase()
        )}`
      );
      const data = await res.json();
      if (data.success) {
        setMyBookings(data.bookings);
        setHistorySearched(true);
      }
    } catch {
      setHistoryError('Could not fetch booking history from server.');
    } finally {
      setLoadingHistory(false);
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

  const startBooking = (rest?: RestaurantInfo) => {
    if (rest) setSelectedRestaurant(rest);
    setMode('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const restaurantMenu = MENU_ITEMS.filter(
    (item) => item.restaurantId === selectedRestaurant.id
  );
  const filteredMenu =
    menuCategory === 'All'
      ? restaurantMenu
      : restaurantMenu.filter((item) => item.category === menuCategory);

  return (
    <div className="min-h-screen bg-white text-stone-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setMode('landing')}
            className="font-serif text-xl sm:text-2xl tracking-tight text-stone-900 cursor-pointer text-left"
          >
            Restaurant Booking System By Neha
          </button>

          {mode === 'landing' && (
            <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-stone-600">
              <a href="#restaurants" className="hover:text-stone-950 transition">
                Restaurants
              </a>
              <a href="#gallery" className="hover:text-stone-950 transition">
                Spaces &amp; Seating
              </a>
              <a href="#menu" className="hover:text-stone-950 transition">
                Menu
              </a>
              <a href="#reviews" className="hover:text-stone-950 transition">
                Reviews
              </a>
            </nav>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowBookingsModal(true);
                setHistoryError('');
              }}
              className="px-3.5 py-1.5 rounded-full border border-stone-200 hover:border-stone-300 text-xs font-semibold text-stone-700 transition cursor-pointer"
            >
              My Bookings
            </button>

            <button
              type="button"
              onClick={() => startBooking()}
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
            restaurant={selectedRestaurant}
            restaurants={RESTAURANTS}
            onChangeRestaurant={setSelectedRestaurant}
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
          {/* Hero Section */}
          <section className="bg-gradient-to-b from-[#FAF7F2] via-[#FAF7F2]/70 to-white pt-14 pb-12 px-4 sm:px-8 border-b border-stone-100">
            <div className="max-w-4xl mx-auto text-center">
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[#C85A32] mb-3">
                3 Signature Venues • Custom Seating Arrangements
              </span>
              <h1 className="font-serif text-5xl sm:text-7xl leading-[1.04] tracking-tight text-stone-900 mb-5">
                Discover &amp; reserve your favorite table in seconds.
              </h1>
              <p className="text-sm sm:text-base text-stone-600 max-w-2xl mx-auto mb-8 leading-relaxed">
                Welcome to <strong>Restaurant Booking System By Neha</strong>.
                Explore three distinct culinary destinations — each with its own
                curated menu and interactive floor-plan seating.
              </p>

              {/* Airbnb-Style Floating Reservation Pill Bar */}
              <div className="max-w-4xl mx-auto bg-white border border-stone-200 rounded-3xl sm:rounded-full p-2.5 shadow-md flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="flex-[1.3] px-4 py-1.5 text-left border-b sm:border-b-0 sm:border-r border-stone-200">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">
                    Restaurant
                  </label>
                  <select
                    value={selectedRestaurant.id}
                    onChange={(e) => {
                      const found = RESTAURANTS.find((r) => r.id === e.target.value);
                      if (found) setSelectedRestaurant(found);
                    }}
                    className="w-full text-xs font-semibold text-stone-900 bg-transparent focus:outline-none"
                  >
                    {RESTAURANTS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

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
                  onClick={() => startBooking()}
                  className="px-6 py-3 rounded-full bg-[#C85A32] hover:bg-[#B24B26] text-white text-xs font-bold transition cursor-pointer whitespace-nowrap"
                >
                  Book Now →
                </button>
              </div>
            </div>
          </section>

          {/* Multiple Restaurants Showcase */}
          <section id="restaurants" className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
            <div className="mb-8">
              <h2 className="font-serif text-3xl sm:text-4xl text-stone-900">
                Choose a Restaurant
              </h2>
              <p className="text-sm text-stone-500 mt-1">
                Select any venue below to inspect its photos, seating zones, and
                menu — or book directly.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {RESTAURANTS.map((rest) => {
                const isActive = selectedRestaurant.id === rest.id;
                return (
                  <div
                    key={rest.id}
                    onClick={() => {
                      setSelectedRestaurant(rest);
                      setMenuCategory('All');
                    }}
                    className={`group rounded-3xl border overflow-hidden transition cursor-pointer flex flex-col justify-between bg-white ${
                      isActive
                        ? 'border-[#C85A32] ring-2 ring-[#C85A32]/20 shadow-md'
                        : 'border-stone-200 hover:border-stone-300 shadow-xs'
                    }`}
                  >
                    <div>
                      <div className="relative h-52 overflow-hidden bg-stone-100">
                        <img
                          src={rest.heroImage}
                          alt={rest.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <span className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-full text-xs font-bold text-stone-900 shadow-xs">
                          ★ {rest.rating}
                        </span>
                        {isActive && (
                          <span className="absolute top-3 left-3 bg-[#C85A32] text-white px-3 py-1 rounded-full text-[11px] font-semibold">
                            Selected Venue
                          </span>
                        )}
                      </div>

                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C85A32]">
                            {rest.cuisine}
                          </span>
                          <span className="text-xs text-stone-500">
                            {rest.priceRange}
                          </span>
                        </div>
                        <h3 className="font-serif text-2xl text-stone-900 mt-1">
                          {rest.name}
                        </h3>
                        <p className="text-xs text-stone-500 mt-1">
                          {rest.location}
                        </p>
                        <p className="text-xs text-stone-600 mt-2.5 leading-relaxed">
                          {rest.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-stone-100">
                      <span className="text-[11px] font-semibold text-stone-500">
                        {rest.zones.length} Seating Zones
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          startBooking(rest);
                        }}
                        className="px-4 py-2 rounded-full bg-[#C85A32] hover:bg-[#B24B26] text-white text-xs font-semibold transition cursor-pointer"
                      >
                        Book Now →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Selected Restaurant Gallery & Seating Zones */}
          <section
            id="gallery"
            className="bg-[#FAF7F2] border-y border-stone-200/80 py-14 px-4 sm:px-8"
          >
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
                    {selectedRestaurant.name}
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 mt-1">
                    Spaces &amp; Seating Arrangement
                  </h2>
                  <p className="text-sm text-stone-600 mt-1">
                    {selectedRestaurant.location} • Pick your exact table on the
                    interactive floor plan when booking
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startBooking(selectedRestaurant)}
                  className="px-6 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B24B26] text-white text-xs font-semibold transition cursor-pointer self-start"
                >
                  View Live Floor Plan &amp; Book →
                </button>
              </div>

              {/* Gallery */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {selectedRestaurant.gallery.map((img) => (
                  <div
                    key={img.label}
                    className="relative h-56 rounded-2xl overflow-hidden bg-stone-200"
                  >
                    <img
                      src={img.src}
                      alt={img.label}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-3 left-3 bg-white/95 px-3 py-1 rounded-full text-xs font-semibold text-stone-900 shadow-xs">
                      {img.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Zones */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {selectedRestaurant.zones.map((z) => (
                  <div
                    key={z.name}
                    className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[11px] font-semibold text-[#C85A32] uppercase tracking-wider">
                        {z.tables}
                      </span>
                      <h3 className="font-serif text-2xl text-stone-900 mt-1 mb-2">
                        {z.name}
                      </h3>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        {z.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startBooking(selectedRestaurant)}
                      className="mt-4 text-left text-xs font-semibold text-stone-900 hover:text-[#C85A32] cursor-pointer"
                    >
                      Book in {z.name} →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Selected Restaurant Menu */}
          <section id="menu" className="max-w-7xl mx-auto px-4 sm:px-8 py-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#C85A32]">
                  {selectedRestaurant.name}
                </span>
                <h2 className="font-serif text-4xl text-stone-900 mt-1">
                  Curated Menu Highlights
                </h2>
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
                  onClick={() => startBooking()}
                  className="px-8 py-3.5 rounded-full bg-[#C85A32] hover:bg-[#B24B26] text-white text-sm font-semibold transition cursor-pointer whitespace-nowrap"
                >
                  Book Now →
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* My Booking History by Gmail Modal */}
      {showBookingsModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-3xl p-6 w-full max-w-2xl max-h-[85vh] flex flex-col shadow-xl">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-serif text-2xl text-stone-900">
                My Booking History
              </h3>
              <button
                type="button"
                onClick={() => setShowBookingsModal(false)}
                className="text-stone-400 hover:text-stone-900 text-sm cursor-pointer"
              >
                Close ✕
              </button>
            </div>
            <p className="text-xs text-stone-500 mb-4">
              Enter your Gmail address to view all your past and upcoming
              reservations across all restaurants.
            </p>

            <form onSubmit={loadMyBookings} className="flex gap-2 mb-4">
              <input
                type="email"
                required
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
                placeholder="Enter your Gmail (e.g. yourname@gmail.com)"
                className="flex-1 px-4 py-2.5 rounded-full bg-[#FAF7F2] border border-stone-200 text-sm text-stone-900 focus:outline-none focus:border-[#C85A32]"
              />
              <button
                type="submit"
                disabled={loadingHistory}
                className="px-5 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B24B26] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                {loadingHistory ? 'Searching...' : 'View History'}
              </button>
            </form>

            {historyError && (
              <p className="text-xs text-red-600 mb-3">{historyError}</p>
            )}

            <div className="overflow-y-auto space-y-2.5 flex-1">
              {!historySearched ? (
                <div className="text-center text-stone-400 text-sm py-10 border border-dashed border-stone-200 rounded-2xl">
                  Enter your Gmail above and click <strong>View History</strong>.
                </div>
              ) : myBookings.length === 0 ? (
                <p className="text-center text-stone-500 text-sm py-8">
                  No reservations found for <strong>{lookupEmail}</strong>.
                </p>
              ) : (
                myBookings.map((b) => (
                  <div
                    key={b._id}
                    className="bg-[#FAF7F2] border border-stone-200 rounded-2xl p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-[#C85A32] text-sm">
                          {b.bookingCode}
                        </span>
                        <span className="text-xs font-semibold text-stone-900">
                          {b.restaurantName}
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
                        {b.customerName} • {b.customerPhone}
                        {b.specialRequests ? ` • Note: ${b.specialRequests}` : ''}
                      </p>
                    </div>
                    {b.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => handleCancelBooking(b._id)}
                        className="px-3.5 py-1.5 rounded-full bg-red-50 text-red-600 border border-red-200 text-xs font-semibold cursor-pointer shrink-0"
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
