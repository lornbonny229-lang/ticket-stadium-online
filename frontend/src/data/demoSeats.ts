import type { SeatRecord, SeatCategory } from '../types/seating';

export const DEMO_CATEGORY_PRICES: Record<SeatCategory, number> = {
  VIP: 50,
  Premium: 30,
  Standard: 15,
};

const demoSections: Array<{ name: string; category: SeatCategory; count: number }> = [
  { name: 'A', category: 'VIP', count: 60 },
  { name: 'B', category: 'Premium', count: 60 },
  { name: 'C', category: 'Standard', count: 60 },
  { name: 'D', category: 'Standard', count: 60 },
];

export function createDemoSeats(): SeatRecord[] {
  let id = 1;

  return demoSections.flatMap(({ name, category, count }) =>
    Array.from({ length: count }, (_, index) => {
      const seatNumber = index + 1;
      const status = seatNumber % 29 === 0
        ? 'booked'
        : seatNumber % 17 === 0
          ? 'reserved'
          : 'available';

      return {
        id: id++,
        section: name,
        seat_number: `${name}-R${String(Math.ceil(seatNumber / 10)).padStart(2, '0')}-S${String(seatNumber).padStart(2, '0')}`,
        seat_type: category,
        status,
        is_available: status === 'available',
        price: DEMO_CATEGORY_PRICES[category],
      };
    }),
  );
}

export const demoSeats = createDemoSeats();
