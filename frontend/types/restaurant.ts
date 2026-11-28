export type ZoneName =
  | 'Main Dining'
  | 'Window & Patio'
  | 'Rooftop Lounge'
  | 'VIP Cabins';

export type TableShape = 'round' | 'square' | 'rectangle' | 'booth';

export interface TableItem {
  _id: string;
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
