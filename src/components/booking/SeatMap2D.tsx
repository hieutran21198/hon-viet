'use client';

import { TICKET_TIERS } from '../../data/show';
import type { Seat, SeatStatus } from '../../data/seats';
import { formatVND } from '../../utils/format';

interface Props {
  seats: Seat[];
  selectedIds: Set<string>;
  onToggle: (seatId: string) => void;
  maxSelectable?: number;
}

const STATUS_LABEL: Record<SeatStatus, string> = {
  available: 'Trống',
  held: 'Đang giữ',
  sold: 'Đã bán',
};

function seatColor(seat: Seat, selected: boolean): string {
  if (selected) return '#f0d48a';
  if (seat.status === 'sold') return '#4a3f39';
  if (seat.status === 'held') return '#8a5a45';
  const tier = TICKET_TIERS.find((t) => t.id === seat.zone);
  return tier?.color ?? '#8fb3a1';
}

export function SeatMap2D({ seats, selectedIds, onToggle, maxSelectable = 8 }: Props) {
  const width = 640;
  const height = 410;
  const cx = width / 2;
  const scale = 76;
  const top = 54;

  const selectedCount = selectedIds.size;
  const selectedSeats = seats.filter((s) => selectedIds.has(s.id));
  const total = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  return (
    <div className="seatmap2d">
      <p className="seat-scroll-note muted">Vuốt ngang để xem các ghế hai bên.</p>
      <div className="seatmap2d-stage">
        <svg viewBox={`0 0 ${width} ${height}`} className="seatmap2d-svg" role="group" aria-label="Sơ đồ ghế 2D">
          <defs>
            <linearGradient id="stageGlow" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#e2c47e" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#8a5a2a" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width={width} height={height} rx="16" fill="#120f0d" />
          {/* stage */}
          <path d={`M ${cx - 170} 40 Q ${cx} 10 ${cx + 170} 40 L ${cx + 145} 82 Q ${cx} 62 ${cx - 145} 82 Z`} fill="url(#stageGlow)" opacity="0.95" />
          <text x={cx} y="60" textAnchor="middle" fill="#1a1208" fontSize="16" fontWeight="700" letterSpacing="2">SÂN KHẤU</text>
          <text x={cx} y="78" textAnchor="middle" fill="#3a2a14" fontSize="10">Hướng nhìn khán giả</text>

          {seats.map((seat) => {
            const selected = selectedIds.has(seat.id);
            const blocked = seat.status !== 'available' && !selected;
            const x = cx + seat.x * scale;
            const y = top + seat.z * 58;
            return (
              <g
                key={seat.id}
                transform={`translate(${x} ${y})`}
                onClick={() => !blocked && onToggle(seat.id)}
                onKeyDown={(e) => { if (!blocked && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onToggle(seat.id); } }}
                role="button"
                tabIndex={blocked ? -1 : 0}
                aria-label={`Ghế ${seat.id}, ${STATUS_LABEL[seat.status]}${selected ? ', đang chọn' : ''}`}
                aria-disabled={blocked}
                aria-pressed={selected}
                style={{ cursor: blocked ? 'not-allowed' : 'pointer' }}
              >
                <title>{`${seat.id} · ${seat.zone} · ${formatVND(seat.price)} · ${selected ? 'Đang chọn' : STATUS_LABEL[seat.status]}`}</title>
                <rect
                  x={-19} y={-18} width={38} height={36} rx={6}
                  fill={seatColor(seat, selected)}
                  opacity={blocked ? 0.45 : 1}
                  stroke={selected ? '#fff3bf' : 'rgba(255,255,255,0.12)'}
                  strokeWidth={selected ? 2 : 1}
                />
                <text x="0" y="4" textAnchor="middle" fontSize="15" fill={blocked ? '#ddd3c6' : '#120d0a'} fontWeight="700">
                  {seat.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="seatmap-legend">
        <span className="legend-item"><i style={{ background: '#d7b46a' }} />Kim Cương</span>
        <span className="legend-item"><i style={{ background: '#c9ced6' }} />Bạch Kim</span>
        <span className="legend-item"><i style={{ background: '#8fb3a1' }} />Phổ thông</span>
        <span className="legend-item"><i style={{ background: '#f0d48a' }} />Đang chọn</span>
        <span className="legend-item"><i style={{ background: '#8a5a45' }} />Đang giữ</span>
        <span className="legend-item"><i style={{ background: '#4a3f39' }} />Đã bán</span>
      </div>

      <div className="seatmap-summary">
        <span>Đã chọn: <strong>{selectedCount}/{maxSelectable}</strong> ghế</span>
        <span>Tạm tính: <strong>{formatVND(total)}</strong></span>
        {selectedSeats.length > 0 && <span className="muted">Ghế: {selectedSeats.map((s) => s.id).join(', ')}</span>}
      </div>
    </div>
  );
}
