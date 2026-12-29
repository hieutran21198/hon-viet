import { Header } from '../../components/layout/Header';
import { Footer } from '../../components/layout/Footer';
import { LookupForm } from '../../components/lookup/LookupForm';

export default function LookupPage() {
  return (
    <div className="app">
      <Header />
      <main className="section page-section">
        <div className="container narrow">
          <p className="eyebrow">Tra cứu đơn / vé</p>
          <h1 className="section-title">Tìm vé của bạn</h1>
          <p className="muted section-lead">Nhập mã đơn đã tạo trên trình duyệt này. Vé chỉ dùng để trải nghiệm.</p>
          <LookupForm />
        </div>
      </main>
      <Footer />
    </div>
  );
}
