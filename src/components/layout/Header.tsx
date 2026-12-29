import { base } from '../../utils/path';
export function Header() {
  return (
    <header className="header">
      <div className="container header-inner">
        <a className="brand" href={base + '/'}>
          <span className="brand-mark">HỒN VIỆT</span>
          <span className="brand-sub">Cải Lương 3D · Nhà hát TP.HCM</span>
        </a>
        <nav className="nav">
          <a href={base + '/#show'}>Vở diễn</a>
          <a href={base + '/#stage'}>Sân khấu 3D</a>
          <a className="lookup-link" href={base + '/tra-cuu/'}>Tra cứu vé</a>
          <a href={base + '/#booking'} className="nav-cta">Đặt vé demo</a>
        </nav>
      </div>
    </header>
  );
}
