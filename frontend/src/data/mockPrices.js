export const MARKET_MODES = [
  { id: 'peso_vivo', label: '🐂 Ganado en Pie / Peso Vivo (Bs/kg vivo)' },
  { id: 'gancho', label: '🥩 Carne en Gancho / Matadero (Bs/kg gancho)' },
  { id: 'cortes', label: '🛒 Cortes de Carne al Consumidor (Bs/kg)' }
];

export const PESO_VIVO_TYPES = [
  { id: 'novillo_gordo', name: 'Novillo Gordo en Pie (>420 kg)' },
  { id: 'vaquillona', name: 'Vaquillona en Pie (320-380 kg)' },
  { id: 'toro_gordo', name: 'Toro Gordo en Pie (>450 kg)' },
  { id: 'ternero', name: 'Ternero Desmamante (180-220 kg)' },
];

export const MEAT_CUTS = [
  { id: 'pulpa', name: 'Pulpa de Res (Primera)' },
  { id: 'con_hueso', name: 'Carne con Hueso / Pecho' },
  { id: 'molida', name: 'Carne Molida Especial' },
  { id: 'lomo', name: 'Lomo Fino' },
  { id: 'corte_tira', name: 'Costilla / Asado de Tira' },
];

export const GANCHO_TYPES = [
  { id: 'novillo_gancho', name: 'Novillo en Gancho (Canal entera)' },
  { id: 'vaca_gancho', name: 'Vaca de Descarte en Gancho' },
];

export const DEPARTMENTS_DATA = {
  // --- PESO VIVO (GANADO EN PIE) ---
  novillo_gordo: [
    { department: 'Santa Cruz', price: 15.50, prevPrice: 15.00, trend: 'up', variation: '+3.33%', unit: 'Bs/kg vivo' },
    { department: 'Beni', price: 14.80, prevPrice: 14.80, trend: 'stable', variation: '0.00%', unit: 'Bs/kg vivo' },
    { department: 'Tarija', price: 16.00, prevPrice: 15.80, trend: 'up', variation: '+1.27%', unit: 'Bs/kg vivo' },
    { department: 'Cochabamba', price: 16.80, prevPrice: 16.50, trend: 'up', variation: '+1.82%', unit: 'Bs/kg vivo' },
    { department: 'Chuquisaca', price: 16.50, prevPrice: 16.70, trend: 'down', variation: '-1.20%', unit: 'Bs/kg vivo' },
    { department: 'La Paz', price: 17.50, prevPrice: 17.00, trend: 'up', variation: '+2.94%', unit: 'Bs/kg vivo' },
    { department: 'Oruro', price: 17.80, prevPrice: 17.60, trend: 'up', variation: '+1.14%', unit: 'Bs/kg vivo' },
    { department: 'Potosí', price: 18.20, prevPrice: 17.80, trend: 'up', variation: '+2.25%', unit: 'Bs/kg vivo' },
    { department: 'Pando', price: 18.90, prevPrice: 18.50, trend: 'up', variation: '+2.16%', unit: 'Bs/kg vivo' },
  ],
  vaquillona: [
    { department: 'Santa Cruz', price: 14.20, prevPrice: 13.90, trend: 'up', variation: '+2.16%', unit: 'Bs/kg vivo' },
    { department: 'Beni', price: 13.80, prevPrice: 13.80, trend: 'stable', variation: '0.00%', unit: 'Bs/kg vivo' },
    { department: 'Tarija', price: 14.80, prevPrice: 14.50, trend: 'up', variation: '+2.07%', unit: 'Bs/kg vivo' },
    { department: 'Cochabamba', price: 15.40, prevPrice: 15.20, trend: 'up', variation: '+1.32%', unit: 'Bs/kg vivo' },
    { department: 'Chuquisaca', price: 15.10, prevPrice: 15.30, trend: 'down', variation: '-1.31%', unit: 'Bs/kg vivo' },
    { department: 'La Paz', price: 16.20, prevPrice: 15.80, trend: 'up', variation: '+2.53%', unit: 'Bs/kg vivo' },
    { department: 'Oruro', price: 16.50, prevPrice: 16.30, trend: 'up', variation: '+1.23%', unit: 'Bs/kg vivo' },
    { department: 'Potosí', price: 16.90, prevPrice: 16.50, trend: 'up', variation: '+2.42%', unit: 'Bs/kg vivo' },
    { department: 'Pando', price: 17.40, prevPrice: 17.00, trend: 'up', variation: '+2.35%', unit: 'Bs/kg vivo' },
  ],
  ternero: [
    { department: 'Santa Cruz', price: 18.00, prevPrice: 17.50, trend: 'up', variation: '+2.86%', unit: 'Bs/kg vivo' },
    { department: 'Beni', price: 17.20, prevPrice: 17.20, trend: 'stable', variation: '0.00%', unit: 'Bs/kg vivo' },
    { department: 'Tarija', price: 18.50, prevPrice: 18.20, trend: 'up', variation: '+1.65%', unit: 'Bs/kg vivo' },
    { department: 'Cochabamba', price: 19.20, prevPrice: 19.00, trend: 'up', variation: '+1.05%', unit: 'Bs/kg vivo' },
    { department: 'Chuquisaca', price: 19.00, prevPrice: 19.10, trend: 'down', variation: '-0.52%', unit: 'Bs/kg vivo' },
    { department: 'La Paz', price: 20.40, prevPrice: 20.00, trend: 'up', variation: '+2.00%', unit: 'Bs/kg vivo' },
    { department: 'Oruro', price: 20.80, prevPrice: 20.50, trend: 'up', variation: '+1.46%', unit: 'Bs/kg vivo' },
    { department: 'Potosí', price: 21.30, prevPrice: 20.80, trend: 'up', variation: '+2.40%', unit: 'Bs/kg vivo' },
    { department: 'Pando', price: 22.00, prevPrice: 21.50, trend: 'up', variation: '+2.33%', unit: 'Bs/kg vivo' },
  ],

  // --- CARNE EN GANCHO / FRIGORÍFICO ---
  novillo_gancho: [
    { department: 'Santa Cruz', price: 28.50, prevPrice: 28.00, trend: 'up', variation: '+1.79%', unit: 'Bs/kg gancho' },
    { department: 'Beni', price: 27.80, prevPrice: 27.80, trend: 'stable', variation: '0.00%', unit: 'Bs/kg gancho' },
    { department: 'Tarija', price: 29.50, prevPrice: 29.00, trend: 'up', variation: '+1.72%', unit: 'Bs/kg gancho' },
    { department: 'Cochabamba', price: 31.00, prevPrice: 30.50, trend: 'up', variation: '+1.64%', unit: 'Bs/kg gancho' },
    { department: 'Chuquisaca', price: 30.80, prevPrice: 31.00, trend: 'down', variation: '-0.65%', unit: 'Bs/kg gancho' },
    { department: 'La Paz', price: 33.00, prevPrice: 32.20, trend: 'up', variation: '+2.48%', unit: 'Bs/kg gancho' },
    { department: 'Oruro', price: 33.80, prevPrice: 33.40, trend: 'up', variation: '+1.20%', unit: 'Bs/kg gancho' },
    { department: 'Potosí', price: 34.50, prevPrice: 33.80, trend: 'up', variation: '+2.07%', unit: 'Bs/kg gancho' },
    { department: 'Pando', price: 36.00, prevPrice: 35.20, trend: 'up', variation: '+2.27%', unit: 'Bs/kg gancho' },
  ],

  // --- CORTES AL CONSUMIDOR ---
  pulpa: [
    { department: 'Santa Cruz', price: 42.50, prevPrice: 41.00, trend: 'up', variation: '+3.65%', unit: 'Bs/kg' },
    { department: 'Beni', price: 44.00, prevPrice: 44.00, trend: 'stable', variation: '0.00%', unit: 'Bs/kg' },
    { department: 'Tarija', price: 46.50, prevPrice: 45.80, trend: 'up', variation: '+1.53%', unit: 'Bs/kg' },
    { department: 'Cochabamba', price: 48.00, prevPrice: 47.50, trend: 'up', variation: '+1.05%', unit: 'Bs/kg' },
    { department: 'Chuquisaca', price: 48.50, prevPrice: 49.00, trend: 'down', variation: '-1.02%', unit: 'Bs/kg' },
    { department: 'La Paz', price: 51.00, prevPrice: 49.50, trend: 'up', variation: '+3.03%', unit: 'Bs/kg' },
    { department: 'Oruro', price: 52.00, prevPrice: 51.50, trend: 'up', variation: '+0.97%', unit: 'Bs/kg' },
    { department: 'Potosí', price: 53.50, prevPrice: 52.00, trend: 'up', variation: '+2.88%', unit: 'Bs/kg' },
    { department: 'Pando', price: 56.00, prevPrice: 55.00, trend: 'up', variation: '+1.82%', unit: 'Bs/kg' },
  ],
  con_hueso: [
    { department: 'Santa Cruz', price: 32.00, prevPrice: 31.50, trend: 'up', variation: '+1.59%', unit: 'Bs/kg' },
    { department: 'Beni', price: 33.50, prevPrice: 33.50, trend: 'stable', variation: '0.00%', unit: 'Bs/kg' },
    { department: 'Tarija', price: 35.00, prevPrice: 34.50, trend: 'up', variation: '+1.45%', unit: 'Bs/kg' },
    { department: 'Cochabamba', price: 36.50, prevPrice: 36.00, trend: 'up', variation: '+1.39%', unit: 'Bs/kg' },
    { department: 'Chuquisaca', price: 37.00, prevPrice: 37.50, trend: 'down', variation: '-1.33%', unit: 'Bs/kg' },
    { department: 'La Paz', price: 39.00, prevPrice: 38.00, trend: 'up', variation: '+2.63%', unit: 'Bs/kg' },
    { department: 'Oruro', price: 40.00, prevPrice: 39.50, trend: 'up', variation: '+1.27%', unit: 'Bs/kg' },
    { department: 'Potosí', price: 41.50, prevPrice: 40.50, trend: 'up', variation: '+2.47%', unit: 'Bs/kg' },
    { department: 'Pando', price: 43.00, prevPrice: 42.00, trend: 'up', variation: '+2.38%', unit: 'Bs/kg' },
  ],
  molida: [
    { department: 'Santa Cruz', price: 35.00, prevPrice: 34.00, trend: 'up', variation: '+2.94%', unit: 'Bs/kg' },
    { department: 'Beni', price: 36.00, prevPrice: 36.00, trend: 'stable', variation: '0.00%', unit: 'Bs/kg' },
    { department: 'Tarija', price: 38.00, prevPrice: 37.50, trend: 'up', variation: '+1.33%', unit: 'Bs/kg' },
    { department: 'Cochabamba', price: 39.50, prevPrice: 39.00, trend: 'up', variation: '+1.28%', unit: 'Bs/kg' },
    { department: 'Chuquisaca', price: 40.00, prevPrice: 40.00, trend: 'stable', variation: '0.00%', unit: 'Bs/kg' },
    { department: 'La Paz', price: 42.00, prevPrice: 41.00, trend: 'up', variation: '+2.44%', unit: 'Bs/kg' },
    { department: 'Oruro', price: 43.00, prevPrice: 42.50, trend: 'up', variation: '+1.18%', unit: 'Bs/kg' },
    { department: 'Potosí', price: 44.50, prevPrice: 43.50, trend: 'up', variation: '+2.30%', unit: 'Bs/kg' },
    { department: 'Pando', price: 46.00, prevPrice: 45.00, trend: 'up', variation: '+2.22%', unit: 'Bs/kg' },
  ],
  lomo: [
    { department: 'Santa Cruz', price: 58.00, prevPrice: 56.50, trend: 'up', variation: '+2.65%', unit: 'Bs/kg' },
    { department: 'Beni', price: 60.00, prevPrice: 60.00, trend: 'stable', variation: '0.00%', unit: 'Bs/kg' },
    { department: 'Tarija', price: 62.00, prevPrice: 61.00, trend: 'up', variation: '+1.64%', unit: 'Bs/kg' },
    { department: 'Cochabamba', price: 65.00, prevPrice: 64.00, trend: 'up', variation: '+1.56%', unit: 'Bs/kg' },
    { department: 'Chuquisaca', price: 65.50, prevPrice: 66.00, trend: 'down', variation: '-0.76%', unit: 'Bs/kg' },
    { department: 'La Paz', price: 70.00, prevPrice: 68.00, trend: 'up', variation: '+2.94%', unit: 'Bs/kg' },
    { department: 'Oruro', price: 71.00, prevPrice: 70.00, trend: 'up', variation: '+1.43%', unit: 'Bs/kg' },
    { department: 'Potosí', price: 73.00, prevPrice: 71.50, trend: 'up', variation: '+2.10%', unit: 'Bs/kg' },
    { department: 'Pando', price: 78.00, prevPrice: 76.00, trend: 'up', variation: '+2.63%', unit: 'Bs/kg' },
  ],
  corte_tira: [
    { department: 'Santa Cruz', price: 38.00, prevPrice: 37.00, trend: 'up', variation: '+2.70%', unit: 'Bs/kg' },
    { department: 'Beni', price: 39.50, prevPrice: 39.50, trend: 'stable', variation: '0.00%', unit: 'Bs/kg' },
    { department: 'Tarija', price: 41.00, prevPrice: 40.50, trend: 'up', variation: '+1.23%', unit: 'Bs/kg' },
    { department: 'Cochabamba', price: 43.00, prevPrice: 42.00, trend: 'up', variation: '+2.38%', unit: 'Bs/kg' },
    { department: 'Chuquisaca', price: 43.50, prevPrice: 44.00, trend: 'down', variation: '-1.14%', unit: 'Bs/kg' },
    { department: 'La Paz', price: 46.00, prevPrice: 45.00, trend: 'up', variation: '+2.22%', unit: 'Bs/kg' },
    { department: 'Oruro', price: 47.00, prevPrice: 46.50, trend: 'up', variation: '+1.08%', unit: 'Bs/kg' },
    { department: 'Potosí', price: 48.50, prevPrice: 47.50, trend: 'up', variation: '+2.11%', unit: 'Bs/kg' },
    { department: 'Pando', price: 51.00, prevPrice: 50.00, trend: 'up', variation: '+2.00%', unit: 'Bs/kg' },
  ]
};

export const LAST_UPDATE_DATE = '10 de Septiembre, 2026';
