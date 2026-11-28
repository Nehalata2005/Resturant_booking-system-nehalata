const Table = require('./models/Table');

const DEFAULT_TABLES = [
  // Main Dining (6 tables)
  {
    tableNumber: 'M1',
    name: 'Centerpiece Round',
    zone: 'Main Dining',
    capacity: 4,
    shape: 'round',
    position: { x: 22, y: 28 },
    features: ['Chandelier View', 'Central'],
  },
  {
    tableNumber: 'M2',
    name: 'Bistro Two-Top',
    zone: 'Main Dining',
    capacity: 2,
    shape: 'square',
    position: { x: 50, y: 24 },
    features: ['Quick Service', 'Near Bar'],
  },
  {
    tableNumber: 'M3',
    name: 'Family Feast',
    zone: 'Main Dining',
    capacity: 6,
    shape: 'rectangle',
    position: { x: 78, y: 28 },
    features: ['Spacious', 'Group Friendly'],
  },
  {
    tableNumber: 'M4',
    name: 'Cozy Corner Booth',
    zone: 'Main Dining',
    capacity: 4,
    shape: 'booth',
    position: { x: 22, y: 70 },
    features: ['Plush Seating', 'Quiet'],
  },
  {
    tableNumber: 'M5',
    name: 'Chef Counter View',
    zone: 'Main Dining',
    capacity: 4,
    shape: 'round',
    position: { x: 50, y: 68 },
    features: ['Open Kitchen View'],
  },
  {
    tableNumber: 'M6',
    name: 'Grand Banquet',
    zone: 'Main Dining',
    capacity: 8,
    shape: 'rectangle',
    position: { x: 78, y: 72 },
    features: ['Large Party', 'Celebration'],
  },

  // Window & Patio (4 tables)
  {
    tableNumber: 'W1',
    name: 'Sunrise Window',
    zone: 'Window & Patio',
    capacity: 2,
    shape: 'round',
    position: { x: 22, y: 30 },
    features: ['Panoramic Glass', 'Romantic'],
  },
  {
    tableNumber: 'W2',
    name: 'Garden Terrace',
    zone: 'Window & Patio',
    capacity: 4,
    shape: 'square',
    position: { x: 68, y: 30 },
    features: ['Fresh Air', 'Planters'],
  },
  {
    tableNumber: 'W3',
    name: 'Window Booth',
    zone: 'Window & Patio',
    capacity: 4,
    shape: 'booth',
    position: { x: 25, y: 72 },
    features: ['Street View', 'Cushioned'],
  },
  {
    tableNumber: 'W4',
    name: 'Patio Pergola',
    zone: 'Window & Patio',
    capacity: 6,
    shape: 'rectangle',
    position: { x: 70, y: 72 },
    features: ['Outdoor', 'Fairy Lights'],
  },

  // Rooftop Lounge (4 tables)
  {
    tableNumber: 'R1',
    name: 'Skyline Couple',
    zone: 'Rooftop Lounge',
    capacity: 2,
    shape: 'round',
    position: { x: 25, y: 28 },
    features: ['City View', 'Sunset Spot'],
  },
  {
    tableNumber: 'R2',
    name: 'Starlight Lounge',
    zone: 'Rooftop Lounge',
    capacity: 4,
    shape: 'round',
    position: { x: 70, y: 28 },
    features: ['Fire Pit', 'Cocktail Service'],
  },
  {
    tableNumber: 'R3',
    name: 'Deck Sofa Booth',
    zone: 'Rooftop Lounge',
    capacity: 6,
    shape: 'booth',
    position: { x: 28, y: 72 },
    features: ['Lounge Seating', 'DJ View'],
  },
  {
    tableNumber: 'R4',
    name: 'Horizon High-Top',
    zone: 'Rooftop Lounge',
    capacity: 4,
    shape: 'square',
    position: { x: 72, y: 72 },
    features: ['Bar Side', 'Breezy'],
  },

  // VIP Cabins (4 tables)
  {
    tableNumber: 'V1',
    name: 'Emerald Suite',
    zone: 'VIP Cabins',
    capacity: 6,
    shape: 'rectangle',
    position: { x: 25, y: 30 },
    features: ['Private Door', 'Dedicated Butler'],
  },
  {
    tableNumber: 'V2',
    name: 'Amber Alcove',
    zone: 'VIP Cabins',
    capacity: 4,
    shape: 'booth',
    position: { x: 72, y: 30 },
    features: ['Curtained', 'Intimate'],
  },
  {
    tableNumber: 'V3',
    name: 'Royal Boardroom',
    zone: 'VIP Cabins',
    capacity: 10,
    shape: 'rectangle',
    position: { x: 48, y: 72 },
    features: ['Private AV', 'Soundproof', 'Butler'],
  },
];

async function seedTables() {
  const count = await Table.countDocuments();
  if (count === 0) {
    await Table.insertMany(DEFAULT_TABLES);
    console.log(`Seeded ${DEFAULT_TABLES.length} restaurant tables into MongoDB.`);
  }
}

module.exports = { seedTables };
