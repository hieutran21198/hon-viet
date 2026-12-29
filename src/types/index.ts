export type TicketTierId = 'diamond' | 'platinum' | 'standard';

export interface TicketTier {
  id: TicketTierId;
  name: string;
  price: number;
  color: string;
  description: string;
  perks: string[];
}

export interface Performance {
  id: string;
  dateLabel: string;
  timeLabel: string;
  note: string;
}

export interface Show {
  title: string;
  subtitle: string;
  venue: string;
  city: string;
  duration: string;
  description: string;
  highlights: string[];
}

export interface CartItem {
  tierId: TicketTierId;
  quantity: number;
}
