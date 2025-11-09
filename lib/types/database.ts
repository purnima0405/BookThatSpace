export type UserRole = 'organiser' | 'owner';

export interface User {
  id: string;
  roles: UserRole[];
  name: string | null;
  email: string | null;
  default_city: string | null;
  created_at: string;
  updated_at: string;
}

export interface Venue {
  id: number;
  owner_id: string;
  name: string;
  description: string | null;
  city: 'blr' | 'hyd';
  address: string | null;
  location: { x: number; y: number } | null; // PostGIS point
  hourly_price: number | null;
  capacity: number | null;
  amenities: string[]; // JSON array
  created_at: string;
  updated_at: string;
}

export interface VenueImage {
  id: number;
  venue_id: number;
  url: string;
  file_id: string | null;
  width: number | null;
  height: number | null;
  sort_order: number;
  created_at: string;
}

export interface VenueHours {
  id: number;
  venue_id: number;
  weekday: number; // 0 = Sunday, 6 = Saturday
  open_time: string; // HH:MM format
  close_time: string; // HH:MM format
  created_at: string;
}

export interface VenueHoursOverride {
  id: number;
  venue_id: number;
  date: string; // YYYY-MM-DD format
  is_closed: boolean;
  open_time: string | null;
  close_time: string | null;
  created_at: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'expired';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export interface Booking {
  id: number;
  venue_id: number;
  organiser_id: string;
  starts_at: string;
  ends_at: string;
  total_amount: number;
  booking_status: BookingStatus;
  payment_status: PaymentStatus;
  created_at: string;
  updated_at: string;
}

// Form types for venue creation
export interface CreateVenueFormData {
  name: string;
  description: string;
  city: 'blr' | 'hyd';
  address: string;
  hourly_price: number;
  capacity: number;
  amenities: string[];
}

// Common amenities list
export const COMMON_AMENITIES = [
  'WiFi',
  'Projector',
  'Whiteboard',
  'Air Conditioning',
  'Parking',
  'Kitchen Access',
  'Sound System',
  'Microphone',
  'Tables & Chairs',
  'Natural Light',
  'Accessible',
  'Power Outlets'
] as const;

// Day constants and types for venue hours
export const WEEKDAYS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' }
] as const;

// Time slot helpers
export const TIME_SLOTS = Array.from({ length: 24 }, (_, i) => {
  const hour = i.toString().padStart(2, '0');
  return `${hour}:00`;
});

// Form type for venue hours
export interface VenueHoursFormData {
  weekday: number;
  open_time: string;
  close_time: string;
}

// Extended venue type with hours
export interface VenueWithHours extends Venue {
  venue_hours: VenueHours[];
} 