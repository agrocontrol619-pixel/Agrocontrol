import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronRight, Sparkles, Beef } from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className={`landing-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="landing-navbar-container">
        {/* Logo */}
        <Link to="/" className="landing-logo">
          <div className="logo-icon-bg">
            <Beef className="logo-icon" size={24} />
          </div>
          <div className="logo-text-group">
            <span className="logo-title">AgroControl</span>
            <span className="logo-tag">PRO</span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="desktop-nav">
          <a href="#caracteristicas" onClick={(e) => scrollToSection(e, 'caracteristicas')}>Características</a>
          <a href="#modulos" onClick={(e) => scrollToSection(e, 'modulos')}>Módulos</a>
          <a href="#precios-carne" onClick={(e) => scrollToSection(e, 'precios-carne')} className="nav-highlight">
            Precios de Carne <span className="badge-new">Bolivia</span>
          </a>
          <a href="#bolsa-ganadera" onClick={(e) => scrollToSection(e, 'bolsa-ganadera')}>Bolsa Ganadera</a>
        </nav>

        {/* Action Buttons */}
        <div className="nav-actions desktop-actions">
          <Link to="/login" className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm shadow-xs transition-colors">
            Iniciar Sesión
          </Link>
        </div>

        {/* Mobile / Tablet: Botón visible de Iniciar Sesión + Hamburguesa */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            to="/login"
            className="inline-flex items-center justify-center min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-xs transition-colors whitespace-nowrap"
          >
            Iniciar Sesión
          </Link>
          <button
            className="mobile-hamburger-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-menu-drawer">
          <nav className="mobile-nav-links">
            <a href="#caracteristicas" onClick={(e) => scrollToSection(e, 'caracteristicas')}>Características</a>
            <a href="#modulos" onClick={(e) => scrollToSection(e, 'modulos')}>Módulos</a>
            <a href="#precios-carne" onClick={(e) => scrollToSection(e, 'precios-carne')} className="nav-highlight">
              Precios de Carne Bolivia 🇧🇴
            </a>
            <a href="#bolsa-ganadera" onClick={(e) => scrollToSection(e, 'bolsa-ganadera')}>Bolsa Ganadera</a>
          </nav>
          <div className="mobile-drawer-actions">
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full min-h-[44px] inline-flex items-center justify-center rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition-colors"
            >
              Iniciar Sesión
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
