'use client';

import { TICKET_TIERS } from '../../data/show';
import type { Seat } from '../../data/seats';
import type { CartItem } from '../../types';
import { formatVND } from '../../utils/format';
import { Button } from '../common/Button';

interface Props {
  items: CartItem[];
  selectedSeats: Seat[];
  totalQty: number;
  totalPrice: number;
  performanceLabel: string;
  onCheckout: () => void;
  onReset: () => void;
}

export function CartSummary({ items, selectedSeats, totalQty, totalPrice, performanceLabel, onCheckout, onReset }: Props) {
  const selected = items.filter((i) => i.quantity > 0);

  return (
    <div className="panel cart-panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Bước 3</p>
          <h3 className="panel-title">Tóm tắt đặt vé</h3>
        </div>
      </div>

      <div className="cart-perf">
        <span className="meta-label">Suất diễn</span>
        <strong>{performanceLabel}</strong>
      </div>

      <div className="cart-lines">
        {selected.length === 0 ? (
          <p className="muted cart-empty">Chưa chọn ghế nào. Hãy bấm ghế trên sơ đồ 2D/3D.</p>
        ) : (
          selected.map((item) => {
            const tier = TICKET_TIERS.find((t) => t.id === item.tierId)!;
            const seatLabels = selectedSeats.filter((s) => s.zone === item.tierId).map((s) => s.id).join(', ');
            return (
              <div key={item.tierId} className="cart-line">
                <div>
                  <span className="cart-line-name">{tier.name}</span>
                  <span className="cart-line-qty">x{item.quantity}</span>
                  {seatLabels && <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>Ghế: {seatLabels}</div>}
                </div>
                <span className="cart-line-price">{formatVND(tier.price * item.quantity)}</span>
              </div>
            );
          })
        )}
      </div>

      {selectedSeats.length > 0 && (
        <div className="cart-selected-seats">
          <span className="meta-label">Ghế đã chọn</span>
          <div className="seatmap-chips compact">
            {selectedSeats.map((s) => (
              <span key={s.id} className="seat-chip static">{s.id}</span>
            ))}
          </div>
        </div>
      )}

      <div className="cart-total">
        <div className="cart-total-row">
          <span>Tổng số ghế</span>
          <strong>{totalQty}</strong>
        </div>
        <div className="cart-total-row total">
          <span>Tạm tính</span>
          <strong>{formatVND(totalPrice)}</strong>
        </div>
      </div>

      <p className="cart-disclaimer">* Sơ đồ ghế và trạng thái là dữ liệu demo. Không có thanh toán thật.</p>

      <div className="cart-actions">
        <Button onClick={onCheckout} disabled={totalQty === 0} className="btn-block">
          Tiếp tục đặt vé (demo)
        </Button>
        <Button variant="ghost" onClick={onReset} className="btn-block" disabled={totalQty === 0 && selected.length === 0}>
          Xoá lựa chọn
        </Button>
      </div>
    </div>
  );
}
