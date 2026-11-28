import { RestaurantInfo } from '@/types/restaurant';

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  category: 'Starters' | 'Mains' | 'Signatures' | 'Desserts & Drinks';
  price: string;
  description: string;
  tag?: string;
}

export const RESTAURANTS: RestaurantInfo[] = [
  {
    id: 'royal-courtyard',
    name: "Neha's Royal Courtyard",
    cuisine: 'Fine Indian & Mughlai Dining',
    tagline: 'Candlelit marble fountains, live sitar evenings, and royal heirloom recipes.',
    location: 'Heritage Garden Wing • Ground Floor',
    rating: '4.9',
    priceRange: '₹₹₹',
    heroImage:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      {
        src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80',
        label: 'Royal Durbar Hall',
      },
      {
        src: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
        label: 'Courtyard Fountain',
      },
      {
        src: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=800&q=80',
        label: 'Private Cabins',
      },
    ],
    zones: [
      {
        name: 'Courtyard Fountain',
        tables: '10 Tables • 2–6 Guests',
        desc: 'Open-air marble courtyard with lotus fountain and hanging brass lanterns.',
      },
      {
        name: 'Royal Durbar Hall',
        tables: '12 Tables • 2–8 Guests',
        desc: 'Grand chandelier dining hall with plush velvet arches and live sitar view.',
      },
      {
        name: 'Private Cabins',
        tables: '8 Suites • 4–10 Guests',
        desc: 'Soundproof silk-draped suites with dedicated butler service.',
      },
    ],
  },
  {
    id: 'rooftop-bistro',
    name: "Neha's Rooftop Bistro",
    cuisine: 'Mediterranean & Wood-Fired Grill',
    tagline: 'Panoramic 12th-floor skyline views, glass pods, and wood-fired artisan plates.',
    location: 'Skyline Terrace • 12th Floor',
    rating: '4.8',
    priceRange: '₹₹₹',
    heroImage:
      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      {
        src: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1000&q=80',
        label: 'Skyline Terrace',
      },
      {
        src: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80',
        label: 'Glass Conservatory',
      },
      {
        src: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=800&q=80',
        label: 'Bar & Fire Pit',
      },
    ],
    zones: [
      {
        name: 'Skyline Terrace',
        tables: '10 Tables • 2–8 Guests',
        desc: 'Breezy glass-railing deck overlooking the city sunset and fairy lights.',
      },
      {
        name: 'Glass Conservatory',
        tables: '10 Tables • 2–6 Guests',
        desc: 'Climate-controlled botanical glasshouse with olive grove booths.',
      },
      {
        name: 'Bar & Fire Pit',
        tables: '8 Tables • 2–6 Guests',
        desc: 'Vibrant mixology counter, sunken ember fire pit, and DJ lounge.',
      },
    ],
  },
  {
    id: 'coastal-lounge',
    name: "Neha's Coastal Lounge",
    cuisine: 'Coastal Seafood & Artisan Cocktails',
    tagline: 'Waterfront pier dining, live omakase sushi bar, and draped ocean cabanas.',
    location: 'Waterfront Promenade • Pier 4',
    rating: '4.9',
    priceRange: '₹₹₹₹',
    heroImage:
      'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      {
        src: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=80',
        label: 'Oceanfront Deck',
      },
      {
        src: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80',
        label: "Chef's Sushi Bar",
      },
      {
        src: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
        label: 'VIP Cabanas',
      },
    ],
    zones: [
      {
        name: 'Oceanfront Deck',
        tables: '10 Tables • 2–6 Guests',
        desc: 'Open-air wooden pier with sea breeze and uninterrupted wave views.',
      },
      {
        name: "Chef's Sushi Bar",
        tables: '10 Tables • 2–6 Guests',
        desc: 'Front-row counter seats watching master chefs craft fresh sashimi.',
      },
      {
        name: 'VIP Cabanas',
        tables: '8 Suites • 4–10 Guests',
        desc: 'Linen-draped private cabanas with dedicated server and sound.',
      },
    ],
  },
];

export const MENU_ITEMS: MenuItem[] = [
  // Royal Courtyard
  {
    id: 'rc-s1',
    restaurantId: 'royal-courtyard',
    name: 'Tandoori Smoked Lamb Galouti',
    category: 'Starters',
    price: '₹840',
    description: 'Melt-in-mouth spiced lamb medallions on saffron warqi paratha with mint chutney.',
    tag: 'Chef Special',
  },
  {
    id: 'rc-m1',
    restaurantId: 'royal-courtyard',
    name: 'Slow-Braised Kashmiri Rogan Josh',
    category: 'Mains',
    price: '₹1,180',
    description: '24-hour simmered lamb shank, saffron basmati pulao, and garlic butter naan.',
    tag: 'Bestseller',
  },
  {
    id: 'rc-sig1',
    restaurantId: 'royal-courtyard',
    name: "Neha's Royal Tasting Platter (For 2)",
    category: 'Signatures',
    price: '₹2,650',
    description: '5-course royal tasting experience with artisan breads, kebabs, and dal makhani.',
    tag: 'Signature',
  },
  {
    id: 'rc-d1',
    restaurantId: 'royal-courtyard',
    name: 'Saffron Pistachio Tres Leches',
    category: 'Desserts & Drinks',
    price: '₹490',
    description: 'Cardamom-infused sponge soaked in saffron milk with roasted Iranian pistachios.',
    tag: 'Vegetarian',
  },

  // Rooftop Bistro
  {
    id: 'rb-s1',
    restaurantId: 'rooftop-bistro',
    name: 'Truffle Burrata & Heirloom Tomato',
    category: 'Starters',
    price: '₹680',
    description: 'Creamy Pugliese burrata, aged balsamic glaze, basil oil, and charred sourdough.',
    tag: 'Vegetarian',
  },
  {
    id: 'rb-m1',
    restaurantId: 'rooftop-bistro',
    name: 'Wood-Fired Herb Crusted Salmon',
    category: 'Mains',
    price: '₹1,450',
    description: 'Norwegian salmon fillet, lemon-dill beurre blanc, asparagus, and truffle mash.',
    tag: 'Gluten-Free',
  },
  {
    id: 'rb-sig1',
    restaurantId: 'rooftop-bistro',
    name: 'Wild Mushroom & Truffle Risotto',
    category: 'Signatures',
    price: '₹980',
    description: 'Acquerello carnaroli rice, porcini ragout, 24-month Parmigiano, and black truffle.',
    tag: 'Vegetarian',
  },
  {
    id: 'rb-d1',
    restaurantId: 'rooftop-bistro',
    name: 'Smoked Rosemary Negroni / Zero-Proof',
    category: 'Desserts & Drinks',
    price: '₹620',
    description: 'Botanical bitters, blood orange, and charred rosemary smoke.',
  },

  // Coastal Lounge
  {
    id: 'cl-s1',
    restaurantId: 'coastal-lounge',
    name: 'Pan-Seared Hokkaido Scallops',
    category: 'Starters',
    price: '₹960',
    description: 'Cauliflower velouté, crispy capers, and brown butter herb drizzle.',
    tag: 'Chef Special',
  },
  {
    id: 'cl-m1',
    restaurantId: 'coastal-lounge',
    name: 'Cedar-Plank Miso Black Cod',
    category: 'Mains',
    price: '₹1,790',
    description: 'Miso-glazed black cod roasted on cedar wood with pickled ginger and jasmine rice.',
    tag: 'Signature',
  },
  {
    id: 'cl-sig1',
    restaurantId: 'coastal-lounge',
    name: 'Grand Coastal Omakase Boat (For 2)',
    category: 'Signatures',
    price: '₹3,200',
    description: 'Chef-curated sashimi, spicy tuna crispy rice, lobster tail, and yuzu ponzu.',
    tag: 'Bestseller',
  },
  {
    id: 'cl-d1',
    restaurantId: 'coastal-lounge',
    name: 'Mango Passionfruit Spritz',
    category: 'Desserts & Drinks',
    price: '₹390',
    description: 'Fresh Alphonso puree, sparkling elderflower, and crushed mint.',
    tag: 'Non-Alcoholic',
  },
];

export const REVIEWS = [
  {
    name: 'Aarav Mehta',
    rating: '5.0',
    text: "Booked Neha's Rooftop Bistro at sunset. Choosing our exact table on the Skyline Terrace made our anniversary effortless.",
  },
  {
    name: 'Priya Sharma',
    rating: '4.9',
    text: "Each restaurant has its own vibe and seating layout! Checking all our past reservations with just Gmail is super convenient.",
  },
  {
    name: 'Rohan Kapoor',
    rating: '5.0',
    text: "The Private Cabins at Neha's Royal Courtyard are serene and spacious. Instant booking without any OTP hassle!",
  },
];
