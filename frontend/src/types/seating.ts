export type SeatCategory = 'VIP' | 'Premium' | 'Standard';
export type SeatStatus = 'Available' | 'Selected' | 'Sold' | 'Reserved';

export interface SeatRecord {
  id: number;
  section: string;
  seat_number: string | number;
  seat_type: string;
  status?: string;
  booking_status?: string;
  is_available?: boolean;
  price?: number | string;
}

export interface SeatingEvent {
  id: number;
  event_name: string;
  event_date: string;
  start_time: string;
  ticket_price: number | string;
  sport_type?: string;
  stadium?: {
    stadium_name?: string;
    capacity?: number | string;
  };
}

export const SEAT_CATEGORY_COLORS: Record<SeatCategory, string> = {
  VIP: '#EF4444',
  Premium: '#FACC15',
  Standard: '#3B82F6',
};

export const SEAT_SECTION_CATEGORIES: Record<string, SeatCategory> = {
  A: 'VIP',
  B: 'VIP',
  C: 'Premium',
  D: 'Standard',
  E: 'Standard',
};

export function getSeatCategory(seat: SeatRecord): SeatCategory {
  const type = seat.seat_type.toLowerCase();
  if (type.includes('vip')) return 'VIP';
  if (type.includes('premium')) return 'Premium';
  return SEAT_SECTION_CATEGORIES[seat.section.toUpperCase()] ?? 'Standard';
}

export function getSeatStatus(seat: SeatRecord): Exclude<SeatStatus, 'Selected'> {
  if (seat.booking_status === 'confirmed' || seat.status === 'booked') return 'Sold';
  if (seat.booking_status === 'pending' || seat.status === 'reserved') return 'Reserved';
  if (seat.is_available === false) return 'Reserved';
  return 'Available';
}

export function getSeatPrice(seat: SeatRecord, eventPrice: number): number {
  if (seat.price !== undefined && seat.price !== null && seat.price !== '') {
    const configuredPrice = Number(seat.price);
    if (Number.isFinite(configuredPrice)) return configuredPrice;
  }
  return getSeatCategory(seat) === 'VIP' ? eventPrice * 2 : eventPrice;
}
