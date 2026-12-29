import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { HeroSection } from '../components/hero/HeroSection';
import { StageSection } from '../components/hero/StageSection';
import { BookingSection } from '../components/booking/BookingSection';

export default function HomePage() {
  return (
    <div className="app">
      <Header />
      <main>
        <HeroSection />
        <StageSection />
        <BookingSection />
      </main>
      <Footer />
    </div>
  );
}
