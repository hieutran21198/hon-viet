'use client';
import { base } from '../../utils/path';

import { TICKET_TIERS } from '../../data/show';
import { formatVND } from '../../utils/format';
import { Button } from '../common/Button';
import { CartSummary } from './CartSummary';
import { CheckoutModal } from './CheckoutModal';
import { PerformancePicker } from './PerformancePicker';
import { SeatPicker } from './SeatPicker';
import { ShowInfo } from './ShowInfo';
import { useBooking } from '../../hooks/useBooking';

export function BookingSection() {
  const {
    performanceId, setPerformanceId, selectedSeatIds, setSelectedSeatIds,
    items, totalQty, totalPrice, selectedPerformance, selectedSeats,
    isCheckoutOpen, setIsCheckoutOpen, openCheckout, confirm, confirmed, paymentConfirmed, markPaid, reset,
    submitError,
  } = useBooking();

  const perfLabel = `${selectedPerformance.dateLabel} · ${selectedPerformance.timeLabel}`;

  return (
    <section className="section" id="booking">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Đặt vé demo</p>
            <h2 className="section-title">Chọn suất diễn và ghế ngồi</h2>
            <p className="muted section-lead">Chọn suất, chọn ghế trực tiếp trên sơ đồ 2D/3D, tạo đơn và theo dõi trạng thái xác nhận.</p>
          </div>
        </div>

        {confirmed ? (
          <div className="panel confirmation">
            <p className="eyebrow">{paymentConfirmed ? 'Thanh toán thành công (demo)' : 'Đã tạo đơn (demo)'}</p>
            <h3 className="confirmation-title">{paymentConfirmed ? 'Đã ghi nhận thanh toán' : `Mã đơn: ${confirmed.code}`}</h3>
            <p className="muted">
              {paymentConfirmed
                ? <>Đơn <strong>{confirmed.code}</strong> đã được xác nhận thanh toán (demo). Bạn có thể tra cứu đơn hoặc đặt thêm.</>
                : <>Đơn của bạn đang ở trạng thái <strong>Chờ thanh toán</strong>. Hai mã QR chỉ để minh hoạ. Không chuyển tiền. Bấm “Mô phỏng thanh toán” để xem vé mẫu.</>}
            </p>

            {!paymentConfirmed && (
              <div className="payment-qr-grid">
                {[
                  { name: 'MoMo', src: base + '/images/qr-momo.svg', note: 'Ví MoMo (QR mẫu/demo)' },
                  { name: 'ZaloPay', src: base + '/images/qr-zalopay.svg', note: 'ZaloPay (QR mẫu/demo)' },
                ].map((m) => (
                  <div key={m.name} className="payment-qr-card">
                    <div className="payment-qr-head">
                      <strong>{m.name}</strong>
                      <span className="pill">QR demo</span>
                    </div>
                    <div className="payment-qr-frame">
                      <img src={m.src} alt={`Mã QR ${m.name} (demo)`} className="payment-qr-img" />
                    </div>
                    <p className="muted payment-qr-note">{m.note}</p>
                    <p className="payment-qr-amount">Số tiền: <strong>{formatVND(totalPrice)}</strong></p>
                    <p className="payment-qr-content">Nội dung: <strong>{confirmed.code}</strong></p>
                  </div>
                ))}
              </div>
            )}

            <div className="confirmation-card">
              <div className="confirm-row"><span>Mã đơn</span><strong>{confirmed.code}</strong></div>
              <div className="confirm-row"><span>Trạng thái</span><strong className={paymentConfirmed ? 'status-paid-text' : ''}>{paymentConfirmed ? 'Đã thanh toán (demo)' : 'Chờ thanh toán'}</strong></div>
              <div className="confirm-row"><span>Suất diễn</span><strong>{perfLabel}</strong></div>
              <div className="confirm-row"><span>Ghế</span><strong>{selectedSeatIds.length ? selectedSeatIds.join(', ') : '—'}</strong></div>
              <div className="confirm-tickets">
                {items.filter((i) => i.quantity > 0).map((it) => {
                  const tier = TICKET_TIERS.find((t) => t.id === it.tierId)!;
                  const seats = selectedSeats.filter((s) => s.zone === it.tierId).map((s) => s.id).join(', ');
                  return <div key={it.tierId} className="confirm-ticket"><span>{tier.name} × {it.quantity}{seats ? ` (${seats})` : ''}</span><span>{formatVND(tier.price * it.quantity)}</span></div>;
                })}
              </div>
              <div className="confirm-row total"><span>Tổng (demo)</span><strong>{formatVND(totalPrice)}</strong></div>
            </div>

            {submitError && <p role="alert" className="form-error">{submitError}</p>}
            <div className="confirmation-actions">
              {!paymentConfirmed && <Button onClick={markPaid}>Mô phỏng thanh toán</Button>}
              <a href={base + '/tra-cuu/?code=' + encodeURIComponent(confirmed.code)} className={paymentConfirmed ? 'btn btn-primary' : 'btn btn-ghost'}>Tra cứu đơn / vé</a>
              <Button variant="ghost" onClick={reset}>Đặt thêm (demo)</Button>
            </div>
          </div>
        ) : (
          <div className="booking-grid">
            <div className="booking-main">
              <ShowInfo />
              <PerformancePicker value={performanceId} onChange={(id) => { setPerformanceId(id); setSelectedSeatIds([]); }} />
              <SeatPicker
                key={performanceId}
                selectedSeatIds={selectedSeatIds}
                onChange={setSelectedSeatIds}
                maxSeats={8}
              />
            </div>
            <div className="booking-side">
              <CartSummary
                items={items}
                selectedSeats={selectedSeats}
                totalQty={totalQty}
                totalPrice={totalPrice}
                performanceLabel={perfLabel}
                onCheckout={openCheckout}
                onReset={reset}
              />
            </div>
          </div>
        )}
      </div>

      <CheckoutModal
        open={isCheckoutOpen}
        items={items}
        performance={selectedPerformance}
        selectedSeats={selectedSeats}
        totalPrice={totalPrice}
        submitError={submitError}
        onClose={() => setIsCheckoutOpen(false)}
        onConfirm={confirm}
      />
    </section>
  );
}
