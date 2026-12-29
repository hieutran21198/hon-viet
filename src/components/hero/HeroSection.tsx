'use client';
import { base } from '../../utils/path';

import { SHOW } from '../../data/show';

export function HeroSection() {
  return (
    <section className="hero" id="show">
      <div className="hero-bg" aria-hidden="true">
        <img
          src={base + '/images/cailuong-stage-bg.svg'}
          alt=""
          className="hero-bg-img"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.dataset.fallback) {
              img.dataset.fallback = '1';
              img.src = base + '/images/stage-hero.svg';
            }
          }}
        />
        <div className="hero-overlay" />
        <div className="hero-mist" />
      </div>
      <div className="container hero-content">
        <p className="eyebrow">ĐÊM DIỄN ĐẶC BIỆT · {SHOW.venue.toUpperCase()} · {SHOW.city.toUpperCase()}</p>
        <h1 className="hero-title">
          <span className="hero-title-main">Cải Lương 3D</span>
          <span className="hero-title-sub">Hồn Việt Trong Diện Mạo Số</span>
        </h1>
        <p className="hero-lead">{SHOW.subtitle}</p>
        <div className="hero-actions">
          <a href="#booking" className="btn btn-primary">Đặt vé demo</a>
          <a href="#stage" className="btn btn-ghost">Xem sân khấu 3D</a>
        </div>
        <div className="hero-meta">
          <div><span className="meta-label">Địa điểm</span><strong>{SHOW.venue}, {SHOW.city}</strong></div>
          <div><span className="meta-label">Thời lượng</span><strong>{SHOW.duration}</strong></div>
          <div><span className="meta-label">Trạng thái</span><strong className="status-demo">Demo minh hoạ</strong></div>
        </div>
      </div>
    </section>
  );
}
