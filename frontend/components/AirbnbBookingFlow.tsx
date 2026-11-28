'use client';

import React, { useState } from 'react';
import SeatingMap from '@/components/SeatingMap';
import { BookingItem, RestaurantInfo, TableItem, ZoneName } from '@/types/restaurant';

interface AirbnbBookingFlowProps {
  apiBase: string;
  restaurant: RestaurantInfo;
  restaurants: RestaurantInfo[];
  onChangeRestaurant: (r: RestaurantInfo) => void;
  tables: TableItem[];
  loadingTables: boolean;
  date: string;
  onChangeDate: (d: string) => void;
  timeSlot: string;
  onChangeTimeSlot: (s: string) => void;
  partySize: number;
  onChangePartySize: (n: number) => void;
  today: string;
  timeSlots: string[];
  onBackHome: () => void;
  onBookingSuccess: (b: BookingItem) => void;
}

export default function AirbnbBookingFlow({
  apiBase,
  restaurant,
  restaurants,
  onChangeRestaurant,
  tables,
  loadingTables,
  date,
  onChangeDate,
  timeSlot,
  onChangeTimeSlot,
  partySize,
  onChangePartySize,
  today,
  timeSlots,
  onBackHome,
  onBookingSuccess,
}: AirbnbBookingFlowProps) {
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1: Guest Details first
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // Step 2: Table selection & direct confirm
  const [selectedTable, setSelectedTable] = useState<TableItem | null>(null);
  const [activeZone, setActiveZone] = useState<'All' | ZoneName>('All');
  const [viewMode, setViewMode] = useState<'floor' | 'grid'>('floor');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(
    null
  );

  const handleStep1Continue = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !customerPhone.trim() || !customerEmail.includes('@')) {
      setError('Please enter your full name, phone number, and Gmail address (used to view your booking history).');
      return;
    }
    setStep(2);
  };

  const handleConfirmBooking = async () => {
    if (!selectedTable) return;
    setError('');
    setLoading(true);

    try {
      const bRes = await fetch(`${apiBase}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableId: selectedTable._id,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: customerPhone.trim(),
          guests: partySize,
          date,
          timeSlot,
          specialRequests: specialRequests.trim(),
        }),
      });
      const bData = await bRes.json();
      if (!bRes.ok || !bData.success) {
        setError(bData.message || 'Could not complete reservation');
      } else {
        setConfirmedBooking(bData.booking);
        onBookingSuccess(bData.booking);
      }
    } catch {
      setError('Network error while confirming reservation.');
    } finally {
      setLoading(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4">
        <div className="bg-white border border-stone-200 rounded-3xl p-8 shadow-sm text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center text-2xl mx-auto mb-4">
            ✓
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32] mb-2">
            Reservation Confirmed
          </p>
          <h2 className="font-serif text-4xl text-stone-900 mb-2">
            We look forward to hosting you, {confirmedBooking.customerName}.
          </h2>
          <p className="text-sm text-stone-500 mb-8">
            You can view all your past &amp; upcoming bookings anytime in{' '}
            <strong>My Bookings</strong> using{' '}
            <strong>{confirmedBooking.customerEmail}</strong>.
          </p>

          <div className="bg-[#FAF7F2] border border-stone-200 rounded-2xl p-6 text-left space-y-3 text-sm mb-8">
            <div className="flex justify-between border-b border-stone-200 pb-2.5">
              <span className="text-stone-500">Booking Code</span>
              <span className="font-mono font-bold text-[#C85A32]">
                {confirmedBooking.bookingCode}
              </span>
            </div>
            <div className="flex justify-between border-b border-stone-200 pb-2.5">
              <span className="text-stone-500">Restaurant</span>
              <span className="font-semibold text-stone-900">
                {confirmedBooking.restaurantName}
              </span>
            </div>
            <div className="flex justify-between border-b border-stone-200 pb-2.5">
              <span className="text-stone-500">Table &amp; Zone</span>
              <span className="font-semibold text-stone-900">
                Table {confirmedBooking.tableNumber} • {confirmedBooking.zone}
              </span>
            </div>
            <div className="flex justify-between border-b border-stone-200 pb-2.5">
              <span className="text-stone-500">Date &amp; Time</span>
              <span className="font-semibold text-stone-900">
                {confirmedBooking.date} at {confirmedBooking.timeSlot}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Party Size</span>
              <span className="font-semibold text-stone-900">
                {confirmedBooking.guests} Guests
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackHome}
            className="px-6 py-3 rounded-full bg-[#C85A32] hover:bg-[#B24B26] text-white text-sm font-semibold transition cursor-pointer"
          >
            Back to Restaurants
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-8 pb-28 lg:pb-8">
      {/* Top Back & Stepper Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-stone-200">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-700 hover:text-stone-950 cursor-pointer self-start"
        >
          ← Back to Restaurants
        </button>

        {/* Airbnb-style 2-step pill indicator */}
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span
            className={`px-3.5 py-1.5 rounded-full ${
              step === 1
                ? 'bg-[#C85A32] text-white'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}
          >
            1. Guest Details
          </span>
          <span className="text-stone-300">→</span>
          <span
            className={`px-3.5 py-1.5 rounded-full ${
              step === 2
                ? 'bg-[#C85A32] text-white'
                : 'bg-stone-100 text-stone-500'
            }`}
          >
            2. Choose Table &amp; Confirm
          </span>
        </div>
      </div>

      {/* STEP 1: Guest Details First */}
      {step === 1 && (
        <div className="max-w-xl mx-auto bg-white border border-stone-200 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A32] mb-1">
            Step 1 of 2 • {restaurant.name}
          </p>
          <h1 className="font-serif text-3xl text-stone-900 mb-5">
            Guest Details
          </h1>

          <form onSubmit={handleStep1Continue} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Restaurant Venue
              </label>
              <select
                value={restaurant.id}
                onChange={(e) => {
                  const found = restaurants.find((r) => r.id === e.target.value);
                  if (found) {
                    onChangeRestaurant(found);
                    setSelectedTable(null);
                    setActiveZone('All');
                  }
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-stone-200 text-sm font-semibold text-stone-900 focus:outline-none focus:border-[#C85A32]"
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} — {r.cuisine}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ananya Roy"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-stone-200 text-sm text-stone-900 focus:outline-none focus:border-[#C85A32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-stone-200 text-sm text-stone-900 focus:outline-none focus:border-[#C85A32]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Gmail Address (Used to check your booking history) *
              </label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-stone-200 text-sm text-stone-900 focus:outline-none focus:border-[#C85A32]"
              />
            </div>

            {/* Airbnb-style segmented Date / Time / Guests */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#FAF7F2] p-4 rounded-2xl border border-stone-200">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  min={today}
                  value={date}
                  onChange={(e) => onChangeDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-stone-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                  Time Slot
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => onChangeTimeSlot(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-stone-900"
                >
                  {timeSlots.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                  Guests
                </label>
                <select
                  value={partySize}
                  onChange={(e) => onChangePartySize(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-stone-900"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Special Requests (Optional)
              </label>
              <input
                type="text"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Anniversary setup, high chair, dietary notes..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-stone-200 text-sm text-stone-900 focus:outline-none focus:border-[#C85A32]"
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#C85A32] hover:bg-[#B24B26] text-white font-semibold text-sm transition cursor-pointer shadow-sm"
            >
              Continue to Table Selection →
            </button>
          </form>
        </div>
      )}

      {/* STEP 2: Table & Seating Arrangement Selection + Direct Confirm */}
      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            {loadingTables ? (
              <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center text-stone-500">
                Loading live seating map...
              </div>
            ) : (
              <SeatingMap
                restaurant={restaurant}
                tables={tables}
                selectedTable={selectedTable}
                onSelectTable={setSelectedTable}
                activeZone={activeZone}
                onChangeZone={setActiveZone}
                viewMode={viewMode}
                onChangeViewMode={setViewMode}
                partySize={partySize}
              />
            )}
          </div>

          {/* Airbnb-style Sticky Summary Card */}
          <div className="lg:col-span-4 bg-white border border-stone-200 rounded-2xl p-6 shadow-sm sticky top-24">
            <h3 className="font-serif text-2xl text-stone-900 mb-1">
              Your Reservation Summary
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              {restaurant.name} • Instant Confirmation
            </p>

            <div className="bg-[#FAF7F2] border border-stone-200 rounded-xl p-4 space-y-2.5 text-xs mb-5">
              <div className="flex justify-between">
                <span className="text-stone-500">Guest</span>
                <span className="font-semibold text-stone-900">{customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Gmail</span>
                <span className="font-semibold text-stone-900">{customerEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Phone</span>
                <span className="font-semibold text-stone-900">{customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Date &amp; Time</span>
                <span className="font-semibold text-stone-900">
                  {date} • {timeSlot}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Party Size</span>
                <span className="font-semibold text-stone-900">{partySize} Guests</span>
              </div>
            </div>

            {selectedTable ? (
              <div className="bg-[#C85A32]/5 border border-[#C85A32]/30 rounded-xl p-4 mb-5">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-stone-900 text-sm">
                    Table {selectedTable.tableNumber} — {selectedTable.name}
                  </span>
                  <span className="text-[11px] font-semibold text-[#C85A32]">
                    {selectedTable.capacity} seats
                  </span>
                </div>
                <p className="text-xs text-stone-600">{selectedTable.zone}</p>
              </div>
            ) : (
              <div className="border border-dashed border-stone-300 rounded-xl p-4 text-center text-xs text-stone-500 mb-5">
                Select any green table from the floor plan to continue.
              </div>
            )}

            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                {error}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-full border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                ← Edit
              </button>
              <button
                type="button"
                disabled={!selectedTable || loading}
                onClick={handleConfirmBooking}
                className="flex-1 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B24B26] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition cursor-pointer"
              >
                {loading ? 'Confirming...' : 'Confirm & Reserve'}
              </button>
            </div>
          </div>

          {/* Mobile Sticky Bottom Action Bar */}
          <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-stone-200 px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
            <div className="min-w-0">
              {selectedTable ? (
                <>
                  <p className="text-xs font-bold text-stone-900 truncate">
                    Table {selectedTable.tableNumber} • {selectedTable.zone}
                  </p>
                  <p className="text-[11px] text-stone-500">
                    {date} • {timeSlot} • {partySize}p
                  </p>
                </>
              ) : (
                <p className="text-xs text-stone-500">
                  Tap a green table above
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={!selectedTable || loading}
              onClick={handleConfirmBooking}
              className="px-5 py-2.5 rounded-full bg-[#C85A32] hover:bg-[#B24B26] disabled:opacity-40 text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              {loading ? '...' : 'Confirm →'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
