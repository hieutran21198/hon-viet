'use client';

import { PERFORMANCES } from '../../data/show';

interface Props {
  value: string;
  onChange: (id: string) => void;
}

export function PerformancePicker({ value, onChange }: Props) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Bước 1</p>
          <h3 className="panel-title">Chọn suất diễn</h3>
        </div>
        <span className="pill">{PERFORMANCES.length} suất (demo)</span>
      </div>
      <div className="perf-list">
        {PERFORMANCES.map((p) => (
          <label key={p.id} className={`perf-item ${value === p.id ? 'is-selected' : ''}`}>
            <input
              type="radio"
              name="performance"
              value={p.id}
              checked={value === p.id}
              onChange={() => onChange(p.id)}
            />
            <span className="perf-radio" aria-hidden="true" />
            <div className="perf-main">
              <span className="perf-date">{p.dateLabel}</span>
              <span className="perf-time">{p.timeLabel}</span>
            </div>
            <span className="perf-note">{p.note}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
