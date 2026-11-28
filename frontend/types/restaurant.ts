export type ZoneName = string;

export type TableShape = 'round' | 'square' | 'rectangle' | 'booth';

export interface RestaurantInfo {
  id: string;
  name: string;
  cuisine: string;
  tagline: string;
  location: string;
  rating: string;
  priceRange: string;
  heroImage: string;
  gallery: { src: string; label: string }[];
  zones: { name: string; tables: string; desc: string }[];
}

export interface TableItem {
  _id: string;
  restaurantId: string;
  restaurantName: string;
  tableNumber: string;
  name: string;
  zone: ZoneName;
  capacity: number;
  shape: TableShape;
  position: { x: number; y: number };
  features: string[];
  status: 'available' | 'maintenance';
  isBooked: boolean;
  activeBooking?: {
    bookingCode: string;
    customerName: string;
    guests: number;
    status: string;
  } | null;
}

export interface BookingItem {
  _id: string;
  bookingCode: string;
  restaurantId: string;
  restaurantName: string;
  tableId: string;
  tableNumber: string;
  zone: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  guests: number;
  date: string;
  timeSlot: string;
  specialRequests?: string;
  status: 'confirmed' | 'seated' | 'completed' | 'cancelled';
  createdAt: string;
}
