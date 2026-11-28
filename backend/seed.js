const Table = require('./models/Table');

const RESTAURANTS = [
  {
    id: 'royal-courtyard',
    name: "Neha's Royal Courtyard",
    cuisine: 'Fine Indian & Mughlai Dining',
    location: 'Heritage Garden Wing • Ground Floor',
    rating: '4.9',
    zones: ['Courtyard Fountain', 'Royal Durbar Hall', 'Private Cabins'],
  },
  {
    id: 'rooftop-bistro',
    name: "Neha's Rooftop Bistro",
    cuisine: 'Mediterranean & Wood-Fired Grill',
    location: 'Skyline Terrace • 12th Floor',
    rating: '4.8',
    zones: ['Skyline Terrace', 'Glass Conservatory', 'Bar & Fire Pit'],
  },
  {
    id: 'coastal-lounge',
    name: "Neha's Coastal Lounge",
    cuisine: 'Coastal Seafood & Artisan Cocktails',
    location: 'Waterfront Promenade • Pier 4',
    rating: '4.9',
    zones: ['Oceanfront Deck', "Chef's Sushi Bar", 'VIP Cabanas'],
  },
];

// Symmetric coordinate grids for 8 (4x2), 10 (5x2), and 12 (4x3) tables per room
function getSymmetricCoords(count) {
  if (count === 8) {
    const xs = [15, 38, 62, 85];
    const ys = [31, 71];
    return ys.flatMap((y) => xs.map((x) => ({ x, y })));
  }
  if (count === 10) {
    const xs = [12, 31, 50, 69, 88];
    const ys = [31, 71];
    return ys.flatMap((y) => xs.map((x) => ({ x, y })));
  }
  // 12 (4x3)
  const xs = [15, 38, 62, 85];
  const ys = [25, 52, 79];
  return ys.flatMap((y) => xs.map((x) => ({ x, y })));
}

function buildSymmetricZone(restaurantId, restaurantName, zone, prefix, specs) {
  const coords = getSymmetricCoords(specs.length);
  return specs.map((s, idx) => ({
    restaurantId,
    restaurantName,
    tableNumber: `${prefix}-${idx + 1}`,
    name: s.name,
    zone,
    capacity: s.capacity,
    shape: s.shape,
    position: coords[idx],
    features: s.features,
  }));
}

const DEFAULT_TABLES = [
  // 1. Neha's Royal Courtyard (30 tables: 10 + 12 + 8)
  ...buildSymmetricZone('royal-courtyard', "Neha's Royal Courtyard", 'Courtyard Fountain', 'RC', [
    { name: 'Lotus West 1', capacity: 2, shape: 'round', features: ['Fountain View'] },
    { name: 'Jasmine West', capacity: 4, shape: 'square', features: ['Lanterns'] },
    { name: 'Fountain Center N', capacity: 4, shape: 'round', features: ['Centerpiece'] },
    { name: 'Jasmine East', capacity: 4, shape: 'square', features: ['Lanterns'] },
    { name: 'Lotus East 1', capacity: 2, shape: 'round', features: ['Fountain View'] },
    { name: 'Courtyard Booth W', capacity: 4, shape: 'booth', features: ['Plush Cushions'] },
    { name: 'Marigold West', capacity: 6, shape: 'rectangle', features: ['Garden Edge'] },
    { name: 'Fountain Center S', capacity: 4, shape: 'round', features: ['Centerpiece'] },
    { name: 'Marigold East', capacity: 6, shape: 'rectangle', features: ['Garden Edge'] },
    { name: 'Courtyard Booth E', capacity: 4, shape: 'booth', features: ['Plush Cushions'] },
  ]),
  ...buildSymmetricZone('royal-courtyard', "Neha's Royal Courtyard", 'Royal Durbar Hall', 'RD', [
    { name: 'Chandelier NW', capacity: 4, shape: 'square', features: ['Chandelier'] },
    { name: 'Durbar North W', capacity: 4, shape: 'round', features: ['Sitar View'] },
    { name: 'Durbar North E', capacity: 4, shape: 'round', features: ['Sitar View'] },
    { name: 'Chandelier NE', capacity: 4, shape: 'square', features: ['Chandelier'] },
    { name: 'Arch Booth W', capacity: 4, shape: 'booth', features: ['Carved Arch'] },
    { name: 'Maharaja West', capacity: 6, shape: 'rectangle', features: ['Center Hall'] },
    { name: 'Maharaja East', capacity: 6, shape: 'rectangle', features: ['Center Hall'] },
    { name: 'Arch Booth E', capacity: 4, shape: 'booth', features: ['Carved Arch'] },
    { name: 'Velvet SW', capacity: 2, shape: 'round', features: ['Intimate'] },
    { name: 'Grand Banquet W', capacity: 8, shape: 'rectangle', features: ['Celebration'] },
    { name: 'Grand Banquet E', capacity: 8, shape: 'rectangle', features: ['Celebration'] },
    { name: 'Velvet SE', capacity: 2, shape: 'round', features: ['Intimate'] },
  ]),
  ...buildSymmetricZone('royal-courtyard', "Neha's Royal Courtyard", 'Private Cabins', 'PC', [
    { name: 'Emerald Suite W', capacity: 6, shape: 'rectangle', features: ['Private Door'] },
    { name: 'Saffron Alcove W', capacity: 4, shape: 'booth', features: ['Silk Curtains'] },
    { name: 'Saffron Alcove E', capacity: 4, shape: 'booth', features: ['Silk Curtains'] },
    { name: 'Ruby Suite E', capacity: 6, shape: 'rectangle', features: ['Private Door'] },
    { name: 'Pearl Cabin W', capacity: 4, shape: 'round', features: ['Quiet'] },
    { name: 'Nizam Royal W', capacity: 8, shape: 'rectangle', features: ['Soundproof'] },
    { name: 'Nizam Royal E', capacity: 10, shape: 'rectangle', features: ['VIP Tasting'] },
    { name: 'Pearl Cabin E', capacity: 4, shape: 'round', features: ['Quiet'] },
  ]),

  // 2. Neha's Rooftop Bistro (28 tables: 10 + 10 + 8)
  ...buildSymmetricZone('rooftop-bistro', "Neha's Rooftop Bistro", 'Skyline Terrace', 'ST', [
    { name: 'Sunset Edge W1', capacity: 2, shape: 'round', features: ['City Skyline'] },
    { name: 'Horizon W', capacity: 4, shape: 'square', features: ['Glass Railing'] },
    { name: 'Skyline Center N', capacity: 4, shape: 'round', features: ['Sunset Spot'] },
    { name: 'Horizon E', capacity: 4, shape: 'square', features: ['Glass Railing'] },
    { name: 'Sunset Edge E1', capacity: 2, shape: 'round', features: ['City Skyline'] },
    { name: 'Terrace Booth W', capacity: 4, shape: 'booth', features: ['Fairy Lights'] },
    { name: 'Starlight W', capacity: 6, shape: 'rectangle', features: ['Group Dining'] },
    { name: 'Skyline Center S', capacity: 4, shape: 'round', features: ['Breezy'] },
    { name: 'Starlight E', capacity: 8, shape: 'rectangle', features: ['Group Dining'] },
    { name: 'Terrace Booth E', capacity: 4, shape: 'booth', features: ['Fairy Lights'] },
  ]),
  ...buildSymmetricZone('rooftop-bistro', "Neha's Rooftop Bistro", 'Glass Conservatory', 'GC', [
    { name: 'Botanical Pod W', capacity: 4, shape: 'round', features: ['Planters'] },
    { name: 'Conservatory N1', capacity: 2, shape: 'square', features: ['Romantic'] },
    { name: 'Atrium Center N', capacity: 4, shape: 'round', features: ['Glass Ceiling'] },
    { name: 'Conservatory N2', capacity: 2, shape: 'square', features: ['Romantic'] },
    { name: 'Botanical Pod E', capacity: 4, shape: 'round', features: ['Planters'] },
    { name: 'Olive Booth W', capacity: 6, shape: 'booth', features: ['Plush Sofa'] },
    { name: 'Glass Feast W', capacity: 6, shape: 'rectangle', features: ['Kitchen View'] },
    { name: 'Atrium Center S', capacity: 4, shape: 'round', features: ['Glass Ceiling'] },
    { name: 'Glass Feast E', capacity: 6, shape: 'rectangle', features: ['Kitchen View'] },
    { name: 'Olive Booth E', capacity: 6, shape: 'booth', features: ['Plush Sofa'] },
  ]),
  ...buildSymmetricZone('rooftop-bistro', "Neha's Rooftop Bistro", 'Bar & Fire Pit', 'BF', [
    { name: 'Mixology High W1', capacity: 2, shape: 'square', features: ['Bar Side'] },
    { name: 'Ember Fire-Pit W', capacity: 4, shape: 'round', features: ['Fire Pit'] },
    { name: 'Ember Fire-Pit E', capacity: 4, shape: 'round', features: ['Fire Pit'] },
    { name: 'Mixology High E1', capacity: 2, shape: 'square', features: ['Bar Side'] },
    { name: 'Velvet DJ W', capacity: 4, shape: 'booth', features: ['DJ View'] },
    { name: 'Lounge VIP W', capacity: 6, shape: 'rectangle', features: ['Nightlife'] },
    { name: 'Lounge VIP E', capacity: 6, shape: 'rectangle', features: ['Nightlife'] },
    { name: 'Velvet DJ E', capacity: 4, shape: 'booth', features: ['DJ View'] },
  ]),

  // 3. Neha's Coastal Lounge (28 tables: 10 + 10 + 8)
  ...buildSymmetricZone('coastal-lounge', "Neha's Coastal Lounge", 'Oceanfront Deck', 'OD', [
    { name: 'Pier Edge W1', capacity: 2, shape: 'round', features: ['Waterfront'] },
    { name: 'Driftwood W', capacity: 4, shape: 'square', features: ['Sea Breeze'] },
    { name: 'Ocean Center N', capacity: 4, shape: 'round', features: ['Wave View'] },
    { name: 'Driftwood E', capacity: 4, shape: 'square', features: ['Sea Breeze'] },
    { name: 'Pier Edge E1', capacity: 2, shape: 'round', features: ['Waterfront'] },
    { name: 'Coral Deck W', capacity: 4, shape: 'booth', features: ['Cushioned'] },
    { name: 'Harbor Feast W', capacity: 6, shape: 'rectangle', features: ['Seafood Table'] },
    { name: 'Ocean Center S', capacity: 4, shape: 'round', features: ['Wave View'] },
    { name: 'Harbor Feast E', capacity: 6, shape: 'rectangle', features: ['Seafood Table'] },
    { name: 'Coral Deck E', capacity: 4, shape: 'booth', features: ['Cushioned'] },
  ]),
  ...buildSymmetricZone('coastal-lounge', "Neha's Coastal Lounge", "Chef's Sushi Bar", 'SB', [
    { name: 'Omakase Pair W1', capacity: 2, shape: 'square', features: ['Live Chef'] },
    { name: 'Coral Bar W', capacity: 4, shape: 'round', features: ['Raw Bar'] },
    { name: 'Sushi Center N', capacity: 2, shape: 'square', features: ['Counter'] },
    { name: 'Coral Bar E', capacity: 4, shape: 'round', features: ['Raw Bar'] },
    { name: 'Omakase Pair E1', capacity: 2, shape: 'square', features: ['Live Chef'] },
    { name: 'Pearl Booth W', capacity: 4, shape: 'booth', features: ['Banquette'] },
    { name: 'Sashimi Table W', capacity: 6, shape: 'rectangle', features: ['Group'] },
    { name: 'Sushi Center S', capacity: 4, shape: 'round', features: ['Counter'] },
    { name: 'Sashimi Table E', capacity: 6, shape: 'rectangle', features: ['Group'] },
    { name: 'Pearl Booth E', capacity: 4, shape: 'booth', features: ['Banquette'] },
  ]),
  ...buildSymmetricZone('coastal-lounge', "Neha's Coastal Lounge", 'VIP Cabanas', 'VC', [
    { name: 'Azure Cabana W', capacity: 6, shape: 'booth', features: ['Draped Cabana'] },
    { name: 'Lagoon Suite W', capacity: 4, shape: 'round', features: ['Private Deck'] },
    { name: 'Lagoon Suite E', capacity: 4, shape: 'round', features: ['Private Deck'] },
    { name: 'Azure Cabana E', capacity: 6, shape: 'booth', features: ['Draped Cabana'] },
    { name: 'Tide Cabana W', capacity: 4, shape: 'square', features: ['Waterfront'] },
    { name: 'Sovereign West', capacity: 8, shape: 'rectangle', features: ['VIP Butler'] },
    { name: 'Sovereign East', capacity: 10, shape: 'rectangle', features: ['Panoramic Ocean'] },
    { name: 'Tide Cabana E', capacity: 4, shape: 'square', features: ['Waterfront'] },
  ]),
];

async function seedTables() {
  const count = await Table.countDocuments();
  if (count < DEFAULT_TABLES.length) {
    await Table.deleteMany({});
    await Table.insertMany(DEFAULT_TABLES);
    console.log(`Seeded ${DEFAULT_TABLES.length} symmetric tables across ${RESTAURANTS.length} restaurants.`);
  }
}

module.exports = { seedTables, RESTAURANTS };
