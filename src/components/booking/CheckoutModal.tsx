'use client';

import { TICKET_TIERS } from '../../data/show';
import type { Seat } from '../../data/seats';
import type { CartItem, Performance } from '../../types';
import { formatVND } from '../../utils/format';
import { Button } from '../common/Button';

interface Props {
  open: boolean;
  items: CartItem[];
  performance: Performance;
  selectedSeats: Seat[];
  totalPrice: number;
  submitError: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function CheckoutModal({ open, items, performance, selectedSeats, totalPrice, submitError, onClose, onConfirm }: Props) {
  if (!open) return null;
  const selected = items.filter((i) => i.quantity > 0);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Xác nhận đặt vé demo">
      <div className="modal">
        <div className="modal-head">
          <div>
            <p className="eyebrow">Đặt vé demo</p>
            <h3 className="panel-title">Kiểm tra thông tin vé</h3>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Đóng">×</button>
        </div>

        <div className="modal-summary">
          <div className="modal-summary-row"><span>Suất diễn</span><strong>{performance.dateLabel} · {performance.timeLabel}</strong></div>
          <div className="modal-summary-row"><span>Ghế</span><strong>{selectedSeats.length ? selectedSeats.map((s) => s.id).join(', ') : '—'}</strong></div>
          {selected.map((it) => {
            const tier = TICKET_TIERS.find((t) => t.id === it.tierId)!;
            return (
              <div key={it.tierId} className="modal-summary-row">
                <span>{tier.name} × {it.quantity}</span>
                <strong>{formatVND(tier.price * it.quantity)}</strong>
              </div>
            );
          })}
          <div className="modal-summary-row total"><span>Tổng (demo)</span><strong>{formatVND(totalPrice)}</strong></div>
        </div>

        <p className="muted">Đơn thử chỉ lưu trên trình duyệt này. Bạn không cần cung cấp thông tin cá nhân hay chuyển tiền.</p>
        {submitError && <p role="alert" className="form-error">{submitError}</p>}
        <div className="modal-actions">
          <Button variant="ghost" onClick={onClose}>Quay lại</Button>
          <Button onClick={onConfirm}>Xác nhận đặt vé (demo)</Button>
        </div>
      </div>
    </div>
  );
}
