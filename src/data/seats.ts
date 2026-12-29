import { TICKET_TIERS } from './show';
import type { TicketTierId } from '../types';

export type SeatStatus = 'available' | 'held' | 'sold';
export type SeatZone = TicketTierId;

export interface Seat {
  id: string;
  row: string;
  number: number;
  zone: SeatZone;
  status: SeatStatus;
  price: number;
  /** position for 3D/2D layout (meters, centered) */
  x: number;
  z: number;
  angle: number;
}

const ZONE_BY_ROW: Record<string, SeatZone> = {
  A: 'diamond',
  B: 'diamond',
  C: 'platinum',
  D: 'platinum',
  E: 'standard',
  F: 'standard',
};

const SOLD = new Set([
  'A3', 'A4', 'B5', 'B6', 'C2', 'C7', 'C8', 'D1', 'D9', 'E4', 'E5', 'E6', 'F10',
]);
const HELD = new Set(['A7', 'C5', 'D4', 'F2']);

export function generateSeats(): Seat[] {
  const rows: { row: string; count: number; radius: number; z: number }[] = [
    // Row A is closest to stage; seats face toward stage (negative Z).
    { row: 'A', count: 10, radius: 3.2, z: 1.4 },
    { row: 'B', count: 10, radius: 3.9, z: 2.1 },
    { row: 'C', count: 12, radius: 4.7, z: 2.9 },
    { row: 'D', count: 12, radius: 5.4, z: 3.7 },
    { row: 'E', count: 14, radius: 6.2, z: 4.6 },
    { row: 'F', count: 14, radius: 7.0, z: 5.5 },
  ];
  const priceByZone = Object.fromEntries(TICKET_TIERS.map((t) => [t.id, t.price])) as Record<SeatZone, number>;
  const seats: Seat[] = [];
  for (const r of rows) {
    const zone = ZONE_BY_ROW[r.row];
    for (let i = 0; i < r.count; i++) {
      const x = (i - (r.count - 1) / 2) * 0.58;
      const angle = Math.atan2(x, r.radius + 2);
      const z = r.z - (1 - Math.cos(angle)) * 0.9;
      const id = `${r.row}${i + 1}`;
      const status: SeatStatus = SOLD.has(id) ? 'sold' : HELD.has(id) ? 'held' : 'available';
      seats.push({
        id,
        row: r.row,
        number: i + 1,
        zone,
        status,
        price: priceByZone[zone],
        x,
        z,
        angle,
      });
    }
  }
  return seats;
}

export const DEMO_SEATS: Seat[] = generateSeats();
