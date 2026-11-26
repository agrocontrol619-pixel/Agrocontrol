import { Beef, Heart, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import CattleLottie from './CattleLottie';

export default function Footer() {
  return (
    <footer className="landing-footer relative overflow-hidden">
      <div className="landing-container footer-grid items-center">
        {/* Col 1: Brand */}
        <div className="footer-brand">
          <Link to="/" className="landing-logo">
            <div className="logo-icon-bg">
              <Beef className="logo-icon" size={24} />
            </div>
            <div className="logo-text-group">
              <span className="logo-title text-slate-900 font-bold">AgroControl</span>
              <span className="logo-tag">PRO</span>
            </div>
          </Link>
          <p className="footer-brand-desc">
            Plataforma SaaS para la gestión integral del engorde y confinamiento bovino en Bolivia y Latinoamérica.
          </p>
          {/* Animación Lottie de vaca pastando en tonos crema y verde */}
          <div className="mt-4 flex items-center">
            <CattleLottie size={160} />
          </div>
        </div>

        {/* Col 2: Navigation */}
        <div className="footer-nav-col">
          <h4>Navegación</h4>
          <ul>
            <li><a href="#hero">Inicio</a></li>
            <li><a href="#caracteristicas">Características</a></li>
            <li><a href="#modulos">Módulos del Sistema</a></li>
            <li><a href="#precios-carne">Ranking Precios Carne Bolivia</a></li>
            <li><a href="#bolsa-ganadera">Bolsa Ganadera</a></li>
          </ul>
        </div>

        {/* Col 3: Legal & Support */}
        <div className="footer-nav-col">
          <h4>Recursos & Acceso</h4>
          <ul>
            <li><Link to="/login">Iniciar Sesión</Link></li>
            <li><Link to="/dashboard">Panel de Control</Link></li>
            <li><a href="#bolsa-ganadera">Vender Ganado</a></li>
          </ul>
        </div>

        {/* Col 4: Regional Info */}
        <div className="footer-nav-col">
          <h4>Cobertura Regional</h4>
          <p className="footer-region-text">
            Soporte especializado para productores en Santa Cruz, Beni, Cochabamba, Tarija y toda Latinoamérica.
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="landing-container bottom-flex">
          <p>© 2026 AgroControl SaaS. Todos los derechos reservados.</p>
          <p className="made-in-bolivia">
            Hecho con <Heart size={14} className="text-red inline-icon" /> en Bolivia 🇧🇴
          </p>
        </div>
      </div>
    </footer>
  );
}
