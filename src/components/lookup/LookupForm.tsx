'use client';

import { useEffect, useState } from 'react';
import { findOrder, saveOrder, type DemoOrder } from '../../lib/orders';
import { formatVND } from '../../utils/format';
import { Button } from '../common/Button';

function DemoTicket({ code, seat }: { code: string; seat: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let active = true;
    import('qrcode').then((qr) => qr.toDataURL('DEMO HON VIET / ' + code + ' / ' + seat, { width: 200 }))
      .then((url) => { if (active) setSrc(url); })
      .catch(() => { if (active) setSrc(''); });
    return () => { active = false; };
  }, [code, seat]);
  return (
    <div className="demo-ticket">
      <strong>Hồn Việt · Ghế {seat}</strong>
      {src && <img src={src} width="160" height="160" alt={'QR minh hoạ ghế ' + seat} />}
      <small>Vé mẫu · Không dùng để vào cửa</small>
    </div>
  );
}

export function LookupForm() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [order, setOrder] = useState<DemoOrder>();

  function lookup(value: string) {
    setOrder(undefined);
    try {
      const found = findOrder(value);
      setOrder(found);
      setError(found ? '' : 'Không tìm thấy mã đơn này trong 20 đơn gần nhất trên trình duyệt này.');
    } catch {
      setError('Không đọc được dữ liệu. Hãy kiểm tra cài đặt lưu trữ của trình duyệt.');
    }
  }

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get('code');
    if (!value) return;
    const id = requestAnimationFrame(() => { setCode(value); lookup(value); });
    return () => cancelAnimationFrame(id);
  }, []);

  function pay() {
    if (!order) return;
    try {
      const paid = { ...order, paid: true };
      saveOrder(paid);
      setOrder(paid);
      setError('');
    } catch {
      setError('Không thể lưu thay đổi trên trình duyệt này.');
    }
  }

  return (
    <div className="panel lookup-panel">
      <form className="modal-form" onSubmit={(e) => { e.preventDefault(); lookup(code); }}>
        <label className="field">
          <span>Mã đơn</span>
          <input required value={code} onChange={(e) => { setCode(e.target.value); setOrder(undefined); setError(''); }}
            placeholder="HV-AB12CD34" autoComplete="off" maxLength={32} />
        </label>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="modal-actions"><Button type="submit">Tra cứu</Button></div>
      </form>
      {order && (
        <div className="lookup-result" aria-live="polite">
          <div className="confirmation-card">
            <div className="confirm-row"><span>Mã đơn</span><strong>{order.code}</strong></div>
            <div className="confirm-row"><span>Trạng thái</span><strong>{order.paid ? 'Đã thanh toán (demo)' : 'Chờ thanh toán (demo)'}</strong></div>
            <div className="confirm-row"><span>Suất diễn</span><strong>{order.performanceLabel}</strong></div>
            <div className="confirm-row"><span>Ghế</span><strong>{order.seats.join(', ')}</strong></div>
            <div className="confirm-row total"><span>Tổng</span><strong>{formatVND(order.totalAmount)}</strong></div>
          </div>
          {order.paid ? (
            <div className="demo-tickets">
              {order.seats.map(seat => <DemoTicket key={order.code + seat} code={order.code} seat={seat} />)}
            </div>
          ) : <Button onClick={pay}>Mô phỏng thanh toán</Button>}
        </div>
      )}
    </div>
  );
}
