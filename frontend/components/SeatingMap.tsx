'use client';

import React from 'react';
import { TableItem, ZoneName } from '@/types/restaurant';

interface SeatingMapProps {
  tables: TableItem[];
  selectedTable: TableItem | null;
  onSelectTable: (table: TableItem) => void;
  activeZone: 'All' | ZoneName;
  onChangeZone: (zone: 'All' | ZoneName) => void;
  viewMode: 'floor' | 'grid';
  onChangeViewMode: (mode: 'floor' | 'grid') => void;
  partySize: number;
}

const ZONES: ZoneName[] = [
  'Main Dining',
  'Window & Patio',
  'Rooftop Lounge',
  'VIP Cabins',
];

const ZONE_DESCRIPTIONS: Record<ZoneName, string> = {
  'Main Dining': 'Central hall with open kitchen & warm chandelier ambiance',
  'Window & Patio': 'Sunlit glass frontage & lush outdoor garden terrace',
  'Rooftop Lounge': 'Open-air skyline deck with fire pit & cocktail bar',
  'VIP Cabins': 'Soundproof private suites with dedicated butler service',
};

const ZONE_LANDMARKS: Record<ZoneName, { label: string; pos: string }[]> = {
  'Main Dining': [
    { label: 'OPEN KITCHEN', pos: 'top-2.5 left-1/2 -translate-x-1/2' },
    { label: 'BAR COUNTER', pos: 'bottom-2.5 left-4' },
  ],
  'Window & Patio': [
    { label: 'PANORAMIC GLASS WALL', pos: 'top-2.5 left-1/2 -translate-x-1/2' },
    { label: 'GARDEN ENTRANCE', pos: 'bottom-2.5 right-4' },
  ],
  'Rooftop Lounge': [
    { label: 'SKYLINE VIEW', pos: 'top-2.5 left-1/2 -translate-x-1/2' },
    { label: 'DJ & FIRE PIT', pos: 'bottom-2.5 left-4' },
  ],
  'VIP Cabins': [
    { label: 'PRIVATE CORRIDOR', pos: 'top-2.5 left-1/2 -translate-x-1/2' },
    { label: 'BUTLER STATION', pos: 'bottom-2.5 right-4' },
  ],
};

function TableNode({
  table,
  isSelected,
  partySize,
  onSelect,
  compact = false,
}: {
  table: TableItem;
  isSelected: boolean;
  partySize: number;
  onSelect: (t: TableItem) => void;
  compact?: boolean;
}) {
  const isMaint = table.status === 'maintenance';
  const isBooked = table.isBooked;
  const tooSmall = table.capacity < partySize;
  const disabled = isMaint || isBooked || tooSmall;

  let colorClass =
    'bg-emerald-50 border-emerald-500 text-emerald-900 hover:bg-emerald-100 hover:scale-105 cursor-pointer shadow-sm';
  if (isSelected) {
    colorClass =
      'bg-[#C85A32] border-[#9A3E1D] text-white ring-4 ring-[#C85A32]/25 scale-105 cursor-pointer shadow-md';
  } else if (isMaint) {
    colorClass =
      'bg-red-50 border-red-200 text-red-400 cursor-not-allowed opacity-70';
  } else if (isBooked) {
    colorClass =
      'bg-stone-200 border-stone-300 text-stone-500 cursor-not-allowed';
  } else if (tooSmall) {
    colorClass =
      'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed opacity-65';
  }

  const shapeClass =
    table.shape === 'round'
      ? 'rounded-full'
      : table.shape === 'rectangle'
      ? 'rounded-xl px-4'
      : table.shape === 'booth'
      ? 'rounded-2xl border-b-4'
      : 'rounded-lg';

  const sizeClass = compact
    ? table.shape === 'rectangle'
      ? 'min-w-[74px] h-12'
      : 'w-14 h-12'
    : table.shape === 'rectangle'
    ? 'min-w-[108px] h-16'
    : 'w-20 h-16';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(table)}
      style={{
        left: `${table.position.x}%`,
        top: `${table.position.y}%`,
      }}
      title={`${table.tableNumber} • ${table.name} (${table.capacity} seats) — ${
        isMaint
          ? 'Maintenance'
          : isBooked
          ? 'Reserved'
          : tooSmall
          ? `Max ${table.capacity} guests`
          : 'Available'
      }`}
      className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center border-2 transition-all duration-150 ${shapeClass} ${sizeClass} ${colorClass}`}
    >
      <span className="text-xs font-bold leading-tight">
        {table.tableNumber}
      </span>
      <span className="text-[10px] opacity-85 leading-tight">
        {isBooked ? 'Booked' : isMaint ? 'Maint' : `${table.capacity}p`}
      </span>
    </button>
  );
}

export default function SeatingMap({
  tables,
  selectedTable,
  onSelectTable,
  activeZone,
  onChangeZone,
  viewMode,
  onChangeViewMode,
  partySize,
}: SeatingMapProps) {
  const zonesToRender = activeZone === 'All' ? ZONES : [activeZone];
  const filteredTables =
    activeZone === 'All' ? tables : tables.filter((t) => t.zone === activeZone);

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="font-serif text-2xl text-stone-900">
            Select Your Seating Arrangement
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Click any available green table across our 4 dining zones
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#FAF7F2] p-1 rounded-full border border-stone-200 self-start">
          <button
            type="button"
            onClick={() => onChangeViewMode('floor')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              viewMode === 'floor'
                ? 'bg-[#C85A32] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Floor Plan View
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('grid')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-[#C85A32] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            All Tables Grid
          </button>
        </div>
      </div>

      {/* Zone Tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {(['All', ...ZONES] as const).map((z) => (
          <button
            key={z}
            type="button"
            onClick={() => onChangeZone(z)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              activeZone === z
                ? 'bg-[#C85A32]/10 border-[#C85A32] text-[#C85A32]'
                : 'bg-white border-stone-200 text-stone-600 hover:text-stone-900 hover:border-stone-300'
            }`}
          >
            {z === 'All' ? 'All Zones (Full View)' : z}
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-5 text-xs text-stone-600 mb-5 bg-[#FAF7F2] px-4 py-2.5 rounded-xl border border-stone-200/80">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
          Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#C85A32] inline-block" />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-stone-400 inline-block" />
          Reserved
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-stone-200 border border-stone-300 inline-block" />
          Too Small ({`<${partySize}p`})
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-red-300 inline-block" />
          Maintenance
        </span>
      </div>

      {/* Floor Plan Mode */}
      {viewMode === 'floor' ? (
        <div
          className={`grid gap-4 ${
            activeZone === 'All' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {zonesToRender.map((zone) => {
            const zoneTables = tables.filter((t) => t.zone === zone);
            const availableCount = zoneTables.filter(
              (t) =>
                t.status === 'available' &&
                !t.isBooked &&
                t.capacity >= partySize
            ).length;

            return (
              <div
                key={zone}
                className="bg-[#FAF7F2] border border-stone-200 rounded-2xl p-4"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900">{zone}</h3>
                    <p className="text-[11px] text-stone-500">
                      {ZONE_DESCRIPTIONS[zone]}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-stone-200 text-emerald-700">
                    {availableCount} / {zoneTables.length} free
                  </span>
                </div>

                {/* 2D Architectural Canvas */}
                <div
                  className={`relative w-full rounded-xl border border-dashed border-stone-300 bg-white bg-[radial-gradient(#e7e5e4_1px,transparent_1px)] [background-size:16px_16px] overflow-hidden ${
                    activeZone === 'All' ? 'h-64' : 'h-96'
                  }`}
                >
                  {ZONE_LANDMARKS[zone].map((lm) => (
                    <span
                      key={lm.label}
                      className={`absolute ${lm.pos} text-[9px] tracking-widest font-bold text-stone-500 bg-[#FAF7F2] px-2.5 py-0.5 rounded-full border border-stone-200 pointer-events-none`}
                    >
                      {lm.label}
                    </span>
                  ))}

                  {zoneTables.map((t) => (
                    <TableNode
                      key={t._id}
                      table={t}
                      isSelected={selectedTable?._id === t._id}
                      partySize={partySize}
                      onSelect={onSelectTable}
                      compact={activeZone === 'All'}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Grid List Mode */
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredTables.map((t) => {
            const isSelected = selectedTable?._id === t._id;
            const disabled =
              t.status === 'maintenance' || t.isBooked || t.capacity < partySize;

            return (
              <button
                key={t._id}
                type="button"
                disabled={disabled}
                onClick={() => onSelectTable(t)}
                className={`text-left p-4 rounded-xl border transition ${
                  isSelected
                    ? 'bg-[#C85A32]/5 border-[#C85A32] ring-2 ring-[#C85A32]/20'
                    : disabled
                    ? 'bg-stone-50 border-stone-200 opacity-60 cursor-not-allowed'
                    : 'bg-white border-stone-200 hover:border-emerald-500 cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-stone-900 text-sm">
                    {t.tableNumber} — {t.name}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      t.status === 'maintenance'
                        ? 'bg-red-50 text-red-600'
                        : t.isBooked
                        ? 'bg-stone-200 text-stone-600'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {t.status === 'maintenance'
                      ? 'Maintenance'
                      : t.isBooked
                      ? 'Reserved'
                      : 'Available'}
                  </span>
                </div>
                <p className="text-xs text-[#C85A32] font-medium mb-2">
                  {t.zone} • {t.capacity} Seats • {t.shape}
                </p>
                <div className="flex flex-wrap gap-1">
                  {t.features.map((f) => (
                    <span
                      key={f}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-stone-200 text-stone-600"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
