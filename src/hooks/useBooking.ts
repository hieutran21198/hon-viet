'use client';

import { useState } from 'react';
import { PERFORMANCES, TICKET_TIERS } from '../data/show';
import { DEMO_SEATS } from '../data/seats';
import { saveOrder, type DemoOrder } from '../lib/orders';

export function useBooking() {
  const [performanceId, setPerformanceId] = useState(PERFORMANCES[0].id);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [confirmed, setConfirmed] = useState<DemoOrder | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const selectedSeats = DEMO_SEATS.filter((s) => selectedSeatIds.includes(s.id));
  const items = TICKET_TIERS.map((tier) => ({
    tierId: tier.id,
    quantity: selectedSeats.filter((s) => s.zone === tier.id).length,
  }));
  const totalQty = selectedSeats.length;
  const totalPrice = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const selectedPerformance = PERFORMANCES.find((p) => p.id === performanceId) ?? PERFORMANCES[0];

  function record(order: DemoOrder) {
    try {
      saveOrder(order);
      setConfirmed(order);
      setIsCheckoutOpen(false);
      setSubmitError(null);
      requestAnimationFrame(() => document.querySelector('.confirmation')?.scrollIntoView());
    } catch {
      setSubmitError('Không thể lưu vé. Hãy cho phép trình duyệt lưu dữ liệu trang web rồi thử lại.');
    }
  }

  function confirm() {
    if (!totalQty) return;
    record({
      code: 'HV-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
      performanceLabel: selectedPerformance.dateLabel + ' · ' + selectedPerformance.timeLabel,
      seats: selectedSeatIds,
      totalAmount: totalPrice,
      paid: false,
    });
  }

  function reset() {
    setSelectedSeatIds([]);
    setConfirmed(null);
    setIsCheckoutOpen(false);
    setSubmitError(null);
    document.getElementById('booking')?.scrollIntoView();
  }

  return {
    performanceId, setPerformanceId, selectedSeatIds, setSelectedSeatIds,
    items, totalQty, totalPrice, selectedPerformance, selectedSeats,
    isCheckoutOpen, setIsCheckoutOpen, confirm, confirmed, reset, submitError,
    openCheckout: () => { setSubmitError(null); setIsCheckoutOpen(true); },
    paymentConfirmed: confirmed?.paid,
    markPaid: () => confirmed && record({ ...confirmed, paid: true }),
  };
}
