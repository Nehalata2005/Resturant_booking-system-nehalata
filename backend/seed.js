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

// Helper to build a symmetric 3x2 (6 tables) room layout
function buildSymmetricZone(restaurantId, restaurantName, zone, prefix, specs) {
  const coords = [
    { x: 20, y: 31 },
    { x: 50, y: 31 },
    { x: 80, y: 31 },
    { x: 20, y: 71 },
    { x: 50, y: 71 },
    { x: 80, y: 71 },
  ];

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
  // 1. Neha's Royal Courtyard (18 tables = 6 per zone)
  ...buildSymmetricZone('royal-courtyard', "Neha's Royal Courtyard", 'Courtyard Fountain', 'RC', [
    { name: 'Lotus West', capacity: 2, shape: 'round', features: ['Fountain View', 'Candlelit'] },
    { name: 'Fountain Center', capacity: 4, shape: 'round', features: ['Centerpiece', 'Lanterns'] },
    { name: 'Lotus East', capacity: 2, shape: 'round', features: ['Fountain View', 'Candlelit'] },
    { name: 'Jasmine Booth W', capacity: 4, shape: 'booth', features: ['Plush Cushions', 'Quiet'] },
    { name: 'Marigold Feast', capacity: 6, shape: 'rectangle', features: ['Garden Edge', 'Group'] },
    { name: 'Jasmine Booth E', capacity: 4, shape: 'booth', features: ['Plush Cushions', 'Quiet'] },
  ]),
  ...buildSymmetricZone('royal-courtyard', "Neha's Royal Courtyard", 'Royal Durbar Hall', 'RD', [
    { name: 'Chandelier West', capacity: 4, shape: 'square', features: ['Chandelier', 'Sitar View'] },
    { name: 'Durbar Royal', capacity: 6, shape: 'rectangle', features: ['Center Hall', 'Celebration'] },
    { name: 'Chandelier East', capacity: 4, shape: 'square', features: ['Chandelier', 'Sitar View'] },
    { name: 'Velvet Arch W', capacity: 4, shape: 'booth', features: ['Carved Arch', 'Intimate'] },
    { name: 'Maharaja Banquet', capacity: 8, shape: 'rectangle', features: ['Large Party', 'Banquet'] },
    { name: 'Velvet Arch E', capacity: 4, shape: 'booth', features: ['Carved Arch', 'Intimate'] },
  ]),
  ...buildSymmetricZone('royal-courtyard', "Neha's Royal Courtyard", 'Private Cabins', 'PC', [
    { name: 'Emerald Suite', capacity: 6, shape: 'rectangle', features: ['Private Door', 'Butler'] },
    { name: 'Saffron Alcove N', capacity: 4, shape: 'booth', features: ['Silk Curtains', 'Quiet'] },
    { name: 'Ruby Suite', capacity: 6, shape: 'rectangle', features: ['Private Door', 'Butler'] },
    { name: 'Pearl Alcove W', capacity: 4, shape: 'round', features: ['Intimate', 'Curtained'] },
    { name: 'Nizam Royal Room', capacity: 10, shape: 'rectangle', features: ['Soundproof', 'VIP Tasting'] },
    { name: 'Pearl Alcove E', capacity: 4, shape: 'round', features: ['Intimate', 'Curtained'] },
  ]),

  // 2. Neha's Rooftop Bistro (18 tables = 6 per zone)
  ...buildSymmetricZone('rooftop-bistro', "Neha's Rooftop Bistro", 'Skyline Terrace', 'ST', [
    { name: 'Sunset Edge W', capacity: 2, shape: 'round', features: ['City Skyline', 'Sunset'] },
    { name: 'Horizon Four-Top', capacity: 4, shape: 'square', features: ['Glass Railing', 'Breezy'] },
    { name: 'Sunset Edge E', capacity: 2, shape: 'round', features: ['City Skyline', 'Sunset'] },
    { name: 'Terrace Booth W', capacity: 4, shape: 'booth', features: ['Fairy Lights', 'Cozy'] },
    { name: 'Starlight Long', capacity: 8, shape: 'rectangle', features: ['Group Dining', 'Sky View'] },
    { name: 'Terrace Booth E', capacity: 4, shape: 'booth', features: ['Fairy Lights', 'Cozy'] },
  ]),
  ...buildSymmetricZone('rooftop-bistro', "Neha's Rooftop Bistro", 'Glass Conservatory', 'GC', [
    { name: 'Botanical Pod W', capacity: 4, shape: 'round', features: ['Climate Controlled', 'Planters'] },
    { name: 'Conservatory Duo', capacity: 2, shape: 'square', features: ['Romantic', 'Quiet'] },
    { name: 'Botanical Pod E', capacity: 4, shape: 'round', features: ['Climate Controlled', 'Planters'] },
    { name: 'Olive Booth W', capacity: 6, shape: 'booth', features: ['Plush Sofa', 'Kitchen View'] },
    { name: 'Atrium Table', capacity: 6, shape: 'rectangle', features: ['Glass Ceiling', 'Group'] },
    { name: 'Olive Booth E', capacity: 6, shape: 'booth', features: ['Plush Sofa', 'Kitchen View'] },
  ]),
  ...buildSymmetricZone('rooftop-bistro', "Neha's Rooftop Bistro", 'Bar & Fire Pit', 'BF', [
    { name: 'Mixology High W', capacity: 2, shape: 'square', features: ['Bar Side', 'Cocktail'] },
    { name: 'Ember Fire-Pit', capacity: 6, shape: 'round', features: ['Fire Pit', 'Centerpiece'] },
    { name: 'Mixology High E', capacity: 2, shape: 'square', features: ['Bar Side', 'Cocktail'] },
    { name: 'Velvet DJ Booth W', capacity: 4, shape: 'booth', features: ['Lounge', 'DJ View'] },
    { name: 'Skyline Lounge', capacity: 6, shape: 'rectangle', features: ['Nightlife', 'VIP'] },
    { name: 'Velvet DJ Booth E', capacity: 4, shape: 'booth', features: ['Lounge', 'DJ View'] },
  ]),

  // 3. Neha's Coastal Lounge (18 tables = 6 per zone)
  ...buildSymmetricZone('coastal-lounge', "Neha's Coastal Lounge", 'Oceanfront Deck', 'OD', [
    { name: 'Pier Edge W', capacity: 2, shape: 'round', features: ['Waterfront', 'Sea Breeze'] },
    { name: 'Driftwood Center', capacity: 4, shape: 'square', features: ['Sunset Wave View'] },
    { name: 'Pier Edge E', capacity: 2, shape: 'round', features: ['Waterfront', 'Sea Breeze'] },
    { name: 'Coral Deck W', capacity: 4, shape: 'booth', features: ['Oceanfront', 'Cushioned'] },
    { name: 'Harbor Feast', capacity: 6, shape: 'rectangle', features: ['Seafood Platter', 'Group'] },
    { name: 'Coral Deck E', capacity: 4, shape: 'booth', features: ['Oceanfront', 'Cushioned'] },
  ]),
  ...buildSymmetricZone('coastal-lounge', "Neha's Coastal Lounge", "Chef's Sushi Bar", 'SB', [
    { name: 'Omakase Pair W', capacity: 2, shape: 'square', features: ['Live Chef Prep'] },
    { name: 'Coral Bar Four', capacity: 4, shape: 'round', features: ['Raw Bar View'] },
    { name: 'Omakase Pair E', capacity: 2, shape: 'square', features: ['Live Chef Prep'] },
    { name: 'Pearl Booth W', capacity: 4, shape: 'booth', features: ['Curved Banquette'] },
    { name: 'Sashimi Tasting', capacity: 6, shape: 'rectangle', features: ['Chef Counter', 'Group'] },
    { name: 'Pearl Booth E', capacity: 4, shape: 'booth', features: ['Curved Banquette'] },
  ]),
  ...buildSymmetricZone('coastal-lounge', "Neha's Coastal Lounge", 'VIP Cabanas', 'VC', [
    { name: 'Azure Cabana W', capacity: 6, shape: 'booth', features: ['Draped Cabana', 'Server'] },
    { name: 'Lagoon Suite N', capacity: 4, shape: 'round', features: ['Private Deck', 'Ocean'] },
    { name: 'Azure Cabana E', capacity: 6, shape: 'booth', features: ['Draped Cabana', 'Server'] },
    { name: 'Tide Cabana W', capacity: 4, shape: 'square', features: ['Quiet', 'Waterfront'] },
    { name: 'Sovereign Pavilion', capacity: 10, shape: 'rectangle', features: ['Panoramic Ocean', 'VIP Butler'] },
    { name: 'Tide Cabana E', capacity: 4, shape: 'square', features: ['Quiet', 'Waterfront'] },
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
