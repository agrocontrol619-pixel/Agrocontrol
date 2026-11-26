import Navbar from '../../components/landing/Navbar';
import Hero from '../../components/landing/Hero';
import FieldShowcaseCarousel from '../../components/landing/FieldShowcaseCarousel';
import ImpactMetrics from '../../components/landing/ImpactMetrics';
import ModulesGrid from '../../components/landing/ModulesGrid';
import MeatPriceRanking from '../../components/landing/MeatPriceRanking';
import WhyUs from '../../components/landing/WhyUs';
import Testimonials from '../../components/landing/Testimonials';
import CattleSaleSection from '../../components/landing/CattleSaleSection';
import Footer from '../../components/landing/Footer';
import './Landing.css';

export default function Landing() {
  return (
    <div className="landing-page-root">
      <Navbar />
      <main>
        <Hero />
        <FieldShowcaseCarousel />
        <ImpactMetrics />
        <ModulesGrid />
        <MeatPriceRanking />
        <WhyUs />
        <Testimonials />
        {/* Nueva Sección: Bolsa Ganadera para compra/venta de ganado */}
        <CattleSaleSection />
      </main>
      <Footer />
    </div>
  );
}
