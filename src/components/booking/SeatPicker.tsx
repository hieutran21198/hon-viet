'use client';
import { base } from '../../utils/path';

import { useMemo, useState } from 'react';
import { useWebGL } from '../../utils/webgl';
import dynamic from 'next/dynamic';
import { DEMO_SEATS, type Seat } from '../../data/seats';
import { TICKET_TIERS } from '../../data/show';
import type { TicketTierId } from '../../types';
import { formatVND } from '../../utils/format';
import { Button } from '../common/Button';
import { SeatMap2D } from './SeatMap2D';

const SeatMap3D = dynamic(() => import('../three/SeatMap3D').then((m) => m.SeatMap3D), {
  ssr: false,
  loading: () => <div className="stage-fallback"><img src={base + '/images/stage-hero.svg'} alt="Đang tải 3D" /><div className="stage-fallback-label">Đang tải sơ đồ 3D...</div></div>,
});

interface Props {
  selectedSeatIds: string[];
  onChange: (seatIds: string[]) => void;
  maxSeats?: number;
}

export function SeatPicker({ selectedSeatIds, onChange, maxSeats = 8 }: Props) {
  const [view, setView] = useState<'2d' | '3d'>('3d');
  const webglOk = useWebGL();
  const [focusSeatId, setFocusSeatId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // demo: seats are local; in real app they'd come from Supabase per performance
  const seats: Seat[] = useMemo(() => DEMO_SEATS, []);
  const selectedSet = useMemo(() => new Set(selectedSeatIds), [selectedSeatIds]);

  const selectedSeats = seats.filter((s) => selectedSet.has(s.id));
  const total = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const byZone = (zone: TicketTierId) => selectedSeats.filter((s) => s.zone === zone).length;

  const handleToggle = (seatId: string) => {
    const seat = seats.find((s) => s.id === seatId);
    if (!seat) return;
    if (seat.status !== 'available' && !selectedSet.has(seatId)) {
      setNotice(`Ghế ${seatId} hiện không thể chọn.`);
      return;
    }
    const next = new Set(selectedSet);
    if (next.has(seatId)) {
      next.delete(seatId);
      if (seatId === focusSeatId) setFocusSeatId(null);
      setNotice(null);
    } else {
      if (next.size >= maxSeats) {
        setNotice(`Bạn chỉ có thể chọn tối đa ${maxSeats} ghế trong bản demo.`);
        return;
      }
      next.add(seatId);
      setNotice(null);
    }
    onChange(Array.from(next).sort());
  };

  const viewSeat = (id: string | null) => {
    setFocusSeatId(id);
    if (id && view !== '3d') setView('3d');
  };

  const effectiveView = view === '3d' && webglOk ? '3d' : '2d';

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Bước 2</p>
          <h3 className="panel-title">Chọn ghế (2D / 3D)</h3>
          <p className="muted seatmap-hint" style={{ marginTop: 6, fontSize: 14 }}>
            Bấm ghế để chọn. Ghế đã bán/đang giữ sẽ bị khoá. Bạn có thể xoay sơ đồ 3D và xem từ vị trí ghế.
          </p>
        </div>
        <div className="seatmap-view-toggle">
          <button
            type="button"
            className={`btn btn-soft ${effectiveView === '2d' ? 'is-active' : ''}`}
            onClick={() => { setView('2d'); setFocusSeatId(null); }}
          >
            Sơ đồ 2D
          </button>
          <button
            type="button"
            className={`btn btn-soft ${effectiveView === '3d' ? 'is-active' : ''}`}
            onClick={() => setView('3d')}
            disabled={!webglOk}
            title={webglOk ? 'Xem sơ đồ 3D' : 'Thiết bị không hỗ trợ WebGL'}
          >
            Sơ đồ 3D
          </button>
        </div>
      </div>

      {!webglOk && (
        <div className="notice" style={{ marginBottom: 16 }}>
          <strong>WebGL không khả dụng:</strong> đang hiển thị sơ đồ 2D để bạn vẫn chọn ghế bình thường.
        </div>
      )}

      <div className="seatmap-toolbar" style={webglOk ? undefined : { display: 'none' }}>
        <Button variant="soft" onClick={() => viewSeat(null)}>Toàn cảnh</Button>
        <div className="seatmap-toolbar-right">
          <span className="muted" style={{ fontSize: 13 }}>Nhìn từ ghế:</span>
          <select
            className="select seatmap-select"
            value={focusSeatId ?? ''}
            onChange={(e) => setFocusSeatId(e.target.value || null)}
            aria-label="Chọn ghế để xem góc nhìn"
          >
            <option value="">Chọn ghế đã chọn...</option>
            {selectedSeats.map((s) => (
              <option key={s.id} value={s.id}>Ghế {s.id}</option>
            ))}
          </select>
          <Button
            variant="soft"
            onClick={() => {
              const target = focusSeatId || selectedSeats[selectedSeats.length - 1]?.id || null;
              if (target) { setView('3d'); setFocusSeatId(target); }
            }}
            disabled={selectedSeats.length === 0}
          >
            Nhìn từ ghế này
          </Button>
        </div>
      </div>

      {effectiveView === '3d' ? (
        <div className="seatmap3d">
          <SeatMap3D
            seats={seats}
            selectedIds={selectedSet}
            onToggle={handleToggle}
            focusSeatId={focusSeatId}
          />
          <div className="seatmap-legend" style={{ marginTop: 12 }}>
            <span className="legend-item"><i style={{ background: '#d7b46a' }} />Kim Cương</span>
            <span className="legend-item"><i style={{ background: '#c9ced6' }} />Bạch Kim</span>
            <span className="legend-item"><i style={{ background: '#8fb3a1' }} />Phổ thông</span>
            <span className="legend-item"><i style={{ background: '#f0d48a' }} />Đang chọn</span>
            <span className="legend-item"><i style={{ background: '#8a5a45' }} />Đang giữ</span>
            <span className="legend-item"><i style={{ background: '#4a3f39' }} />Đã bán</span>
          </div>
        </div>
      ) : (
        <SeatMap2D seats={seats} selectedIds={selectedSet} onToggle={handleToggle} maxSelectable={maxSeats} />
      )}

      {notice && <p className="form-error" style={{ marginTop: 12 }}>{notice}</p>}

      <div className="seatmap-selection panel-sub">
        <div className="seatmap-selection-head">
          <strong>Ghế đang chọn</strong>
          <span className="muted">{selectedSeats.length}/{maxSeats}</span>
        </div>
        {selectedSeats.length === 0 ? (
          <p className="muted" style={{ fontSize: 14 }}>Chưa chọn ghế. Bấm trực tiếp lên sơ đồ 2D/3D.</p>
        ) : (
          <div className="seatmap-chips">
            {selectedSeats.map((s) => {
              const tier = TICKET_TIERS.find((t) => t.id === s.zone);
              return (
                <button key={s.id} type="button" className="seat-chip" onClick={() => handleToggle(s.id)} title="Bấm để bỏ chọn">
                  <span className="seat-chip-dot" style={{ background: tier?.color }} />
                  <span>{s.id}</span>
                  <span className="muted">{formatVND(s.price)}</span>
                  <span aria-hidden="true">×</span>
                </button>
              );
            })}
          </div>
        )}
        <div className="seatmap-selection-total">
          <div className="cart-total-row"><span>Kim Cương</span><strong>{byZone('diamond')}</strong></div>
          <div className="cart-total-row"><span>Bạch Kim</span><strong>{byZone('platinum')}</strong></div>
          <div className="cart-total-row"><span>Phổ thông</span><strong>{byZone('standard')}</strong></div>
          <div className="cart-total-row total"><span>Tổng tạm tính</span><strong>{formatVND(total)}</strong></div>
        </div>
      </div>
    </div>
  );
}
