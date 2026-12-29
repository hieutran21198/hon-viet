import { base } from '../utils/path';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  icons: { icon: base + '/icon.svg' },
  title: 'Cải Lương 3D: Hồn Việt Trong Diện Mạo Số | Demo đặt vé Nhà hát TP.HCM',
  description: 'Demo bán vé cho chương trình Cải Lương 3D: Hồn Việt Trong Diện Mạo Số tại Nhà hát TP.HCM, TP. Hồ Chí Minh. Bản demo minh hoạ, không phải trang bán vé chính thức.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Cormorant+Garamond:wght@500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="site-bg" aria-hidden="true">
          <div className="site-bg-gradient" />
          <div className="site-bg-pattern" style={{ backgroundImage: `url(${base}/images/cailuong-stage-bg.svg)` }} />
          <div className="site-bg-curtain site-bg-curtain-left" />
          <div className="site-bg-curtain site-bg-curtain-right" />
          <div className="site-bg-glow" />
        </div>
        {children}
      </body>
    </html>
  );
}
