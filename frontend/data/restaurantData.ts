export interface MenuItem {
  id: string;
  name: string;
  category: 'Starters' | 'Mains' | 'Signatures' | 'Desserts & Drinks';
  price: string;
  description: string;
  tag?: string;
}

export const GALLERY_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    alt: "Neha's Restaurant Main Dining Hall",
    label: 'Main Dining Hall',
  },
  {
    src: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    alt: 'Window & Garden Patio Seating',
    label: 'Window & Patio',
  },
  {
    src: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=800&q=80',
    alt: 'Rooftop Lounge & Cocktail Bar',
    label: 'Rooftop Lounge',
  },
  {
    src: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=800&q=80',
    alt: 'Private VIP Cabins',
    label: 'VIP Cabins',
  },
  {
    src: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
    alt: "Chef's Signature Plating",
    label: 'Curated Cuisine',
  },
];

export const MENU_ITEMS: MenuItem[] = [
  // Starters
  {
    id: 's1',
    name: 'Truffle Burrata & Heirloom Tomato',
    category: 'Starters',
    price: '₹680',
    description: 'Creamy Pugliese burrata, aged balsamic glaze, basil oil, and charred sourdough.',
    tag: 'Vegetarian',
  },
  {
    id: 's2',
    name: 'Tandoori Smoked Lamb Galouti',
    category: 'Starters',
    price: '₹840',
    description: 'Melt-in-mouth spiced lamb medallions on saffron warqi paratha with mint chutney.',
    tag: 'Chef Special',
  },
  {
    id: 's3',
    name: 'Crispy Lotus Stem & Chili Honey',
    category: 'Starters',
    price: '₹520',
    description: 'Wok-tossed lotus crisps with toasted sesame, scallions, and wildflower chili honey.',
    tag: 'Vegan',
  },
  {
    id: 's4',
    name: 'Pan-Seared Scallops',
    category: 'Starters',
    price: '₹960',
    description: 'Cauliflower velouté, crispy capers, and brown butter herb drizzle.',
  },

  // Mains
  {
    id: 'm1',
    name: 'Wood-Fired Herb Crusted Salmon',
    category: 'Mains',
    price: '₹1,450',
    description: 'Norwegian salmon fillet, lemon-dill beurre blanc, asparagus, and truffle mash.',
    tag: 'Gluten-Free',
  },
  {
    id: 'm2',
    name: 'Slow-Braised Kashmiri Rogan Josh',
    category: 'Mains',
    price: '₹1,180',
    description: '24-hour simmered lamb shank, saffron basmati pulao, and garlic butter naan.',
    tag: 'Bestseller',
  },
  {
    id: 'm3',
    name: 'Wild Mushroom & Truffle Risotto',
    category: 'Mains',
    price: '₹980',
    description: 'Acquerello carnaroli rice, porcini ragout, 24-month Parmigiano, and black truffle oil.',
    tag: 'Vegetarian',
  },
  {
    id: 'm4',
    name: 'Chargrilled Peri-Peri Half Chicken',
    category: 'Mains',
    price: '₹1,050',
    description: 'Free-range chicken marinated 18 hours, roasted baby potatoes, and charred corn.',
  },

  // Signatures
  {
    id: 'sig1',
    name: "Neha's Royal Tasting Platter (For 2)",
    category: 'Signatures',
    price: '₹2,650',
    description: 'Chef-curated 5-course tasting experience with artisan breads, kebabs, and signature curries.',
    tag: 'Signature',
  },
  {
    id: 'sig2',
    name: '24K Gold Leaf Dal Makhani',
    category: 'Signatures',
    price: '₹890',
    description: '48-hour charcoal-simmered black lentils finished with cultured butter and truffle naan.',
    tag: 'Vegetarian',
  },
  {
    id: 'sig3',
    name: 'Cedar-Plank Black Cod',
    category: 'Signatures',
    price: '₹1,790',
    description: 'Miso-glazed black cod roasted on cedar wood with pickled ginger and jasmine rice.',
  },

  // Desserts & Drinks
  {
    id: 'd1',
    name: 'Warm Belgian Dark Chocolate Fondant',
    category: 'Desserts & Drinks',
    price: '₹540',
    description: 'Molten 70% dark chocolate center served with Madagascar vanilla bean gelato.',
    tag: 'Vegetarian',
  },
  {
    id: 'd2',
    name: 'Saffron Pistachio Tres Leches',
    category: 'Desserts & Drinks',
    price: '₹490',
    description: 'Cardamom-infused sponge soaked in saffron milk with roasted Iranian pistachios.',
    tag: 'Bestseller',
  },
  {
    id: 'd3',
    name: 'Smoked Rosemary Negroni / Zero-Proof',
    category: 'Desserts & Drinks',
    price: '₹620',
    description: 'Botanical bitters, blood orange, and charred rosemary smoke (available zero-proof).',
  },
  {
    id: 'd4',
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
    text: 'The Rooftop Lounge at sunset is unmatched. Choosing our exact table on the floor plan made our anniversary effortless.',
  },
  {
    name: 'Priya Sharma',
    rating: '4.9',
    text: "Neha's Royal Tasting Platter and the Saffron Tres Leches are unforgettable. Warm hospitality and zero wait time.",
  },
  {
    name: 'Rohan Kapoor',
    rating: '5.0',
    text: 'Booked a VIP Cabin for a family dinner. Private, serene, and the OTP confirmation was instant.',
  },
];
