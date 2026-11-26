import { Construction } from 'lucide-react';

export default function PlaceholderPage({ title, icon, color = '#1b4332' }) {
  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1b4332' }}>{title}</h1>
        <p style={{ color: '#6c757d', margin: 0 }}>Módulo en construcción</p>
      </div>
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: '1rem', padding: '4rem',
        background: 'white', borderRadius: '1rem', border: '1px solid #dee2e6',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
      }}>
        <Construction size={64} strokeWidth={1} color={color} />
        <h2 style={{ color }}>Próximamente</h2>
        <p style={{ color: '#6c757d', textAlign: 'center', maxWidth: 400 }}>
          Este módulo se encuentra en desarrollo activo. Será habilitado en el siguiente paso del proyecto.
        </p>
      </div>
    </div>
  );
}
