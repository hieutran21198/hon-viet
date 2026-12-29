import { SHOW } from '../../data/show';

export function ShowInfo() {
  return (
    <div className="panel show-info">
      <p className="eyebrow">Giới thiệu vở diễn</p>
      <h2 className="section-title">Hồn Việt trong diện mạo số</h2>
      <p className="muted">{SHOW.description}</p>
      <ul className="highlight-list">
        {SHOW.highlights.map((h) => (
          <li key={h}><span className="hl-dot" />{h}</li>
        ))}
      </ul>
      <div className="notice">
        <strong>Lưu ý:</strong> Đây là bản demo. Giá vé, suất diễn và thao tác “đặt vé” chỉ để minh hoạ, không phát sinh giao dịch thật.
      </div>
    </div>
  );
}
