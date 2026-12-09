import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, AlertCircle, RefreshCw, ScanLine, CheckCircle2 } from 'lucide-react';

export default function ScannerModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const scannerRef = useRef(null);
  const [cameraError, setCameraError] = useState(null);
  const [scannedResult, setScannedResult] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    let html5QrCode = null;
    let isStopped = false;

    const startScanner = async () => {
      setIsInitializing(true);
      setCameraError(null);
      setScannedResult(null);

      // Esperar un ciclo para que el DOM monte el elemento #qr-reader
      await new Promise((r) => setTimeout(r, 100));

      const element = document.getElementById('qr-reader');
      if (!element) return;

      try {
        html5QrCode = new Html5Qrcode('qr-reader');
        scannerRef.current = html5QrCode;

        const qrCodeSuccessCallback = async (decodedText) => {
          if (isStopped) return;
          isStopped = true;

          setScannedResult(decodedText);

          // Detener la cámara tras escaneo exitoso
          try {
            await html5QrCode.stop();
            html5QrCode.clear();
          } catch (e) {
            console.warn('Error al detener cámara:', e);
          }

          // Procesar el texto detectado
          setTimeout(() => {
            handleNavigation(decodedText);
          }, 600);
        };

        const qrCodeErrorCallback = () => {
          // Ignorar frames sin QR
        };

        const config = {
          fps: 10,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
            const edge = Math.floor(minEdge * 0.75);
            return { width: Math.max(edge, 200), height: Math.max(edge, 200) };
          },
          aspectRatio: 1.0,
        };

        // Preferir cámara trasera ('environment') en celulares
        await html5QrCode.start(
          { facingMode: 'environment' },
          config,
          qrCodeSuccessCallback,
          qrCodeErrorCallback
        );

        setIsInitializing(false);
      } catch (err) {
        console.error('Error al iniciar escáner:', err);
        setIsInitializing(false);
        if (err?.name === 'NotAllowedError' || String(err).includes('Permission')) {
          setCameraError('Permiso de cámara denegado. Permite el acceso a la cámara en los ajustes de tu navegador.');
        } else if (err?.name === 'NotFoundError' || String(err).includes('DevicesNotFoundError')) {
          setCameraError('No se encontró ninguna cámara en este dispositivo.');
        } else {
          setCameraError('No se pudo acceder a la cámara. Asegúrate de estar en una conexión segura (HTTPS/ngrok) y de que ninguna otra app la esté usando.');
        }
      }
    };

    startScanner();

    // Cleanup al desmontar o cerrar
    return () => {
      isStopped = true;
      if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode
          .stop()
          .then(() => html5QrCode.clear())
          .catch((e) => console.warn('Error cleanup scanner:', e));
      }
    };
  }, [isOpen]);

  // Interpreta el QR y navega
  const handleNavigation = (text) => {
    onClose();

    if (!text) return;

    try {
      // Caso 1: Es una URL completa (ej: https://.../verificar/N-001 o /animal/N-001)
      if (text.startsWith('http://') || text.startsWith('https://')) {
        const url = new URL(text);
        if (url.pathname.includes('/verificar/')) {
          const aretePart = url.pathname.split('/verificar/')[1];
          navigate(`/animal/${aretePart}`);
          return;
        }
        if (url.pathname.includes('/animal/')) {
          navigate(url.pathname);
          return;
        }
      }

      // Caso 2: Es una ruta relativa (/verificar/N-001 o /animal/N-001)
      if (text.startsWith('/verificar/')) {
        const aretePart = text.split('/verificar/')[1];
        navigate(`/animal/${aretePart}`);
        return;
      }
      if (text.startsWith('/animal/')) {
        navigate(text);
        return;
      }

      // Caso 3: Es simplemente el arete (ej: "N-001" o "1")
      const areteLimpio = encodeURIComponent(text.trim());
      navigate(`/animal/${areteLimpio}`);
    } catch {
      // Fallback
      navigate(`/animal/${encodeURIComponent(text.trim())}`);
    }
  };

  const handleManualRetry = () => {
    setCameraError(null);
    setIsInitializing(true);
    // Reiniciar disparando el efecto
    const el = document.getElementById('qr-reader');
    if (el) el.innerHTML = '';
    // Forzar re-render
    setScannedResult(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-cream-paper rounded-[14px] overflow-hidden border border-border-mist flex flex-col">
        {/* Cabecera */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-mist bg-forest-ink text-cream-paper">
          <div className="flex items-center gap-2">
            <ScanLine size={20} className="text-sage-mist" />
            <h2 className="text-sm sm:text-base font-serif font-light tracking-wide">Escáner de Caravana QR</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[14px] bg-white/10 hover:bg-white/20 active:scale-95 text-cream-paper transition-all cursor-pointer"
            title="Cerrar cámara"
          >
            <X size={18} />
          </button>
        </div>

        {/* Visor de la cámara */}
        <div className="relative bg-black flex flex-col items-center justify-center min-h-[320px] max-h-[380px] overflow-hidden">
          {/* Contenedor del video html5-qrcode */}
          <div id="qr-reader" className="w-full h-full" style={{ border: 'none' }} />

          {/* Animación y marco de visor verde */}
          {!cameraError && !scannedResult && !isInitializing && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="relative w-56 h-56 border-2 border-emerald-400/40 rounded-2xl">
                {/* Esquinas estilizadas */}
                <span className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                <span className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                <span className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                <span className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />

                {/* Línea de escaneo láser suave */}
                <div
                  className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_#34d399]"
                  style={{
                    animation: 'scanLine 2.2s ease-in-out infinite alternate',
                  }}
                />
              </div>
            </div>
          )}

          {/* Loader inicial */}
          {isInitializing && !cameraError && (
            <div className="absolute inset-0 bg-gray-900/90 flex flex-col items-center justify-center gap-3 text-white p-6 text-center">
              <div className="w-10 h-10 border-3 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-semibold text-gray-300">Iniciando cámara del dispositivo...</span>
            </div>
          )}

          {/* Feedback de escaneo exitoso */}
          {scannedResult && (
            <div className="absolute inset-0 bg-emerald-900/95 flex flex-col items-center justify-center gap-3 text-white p-6 text-center animate-fadeIn">
              <CheckCircle2 size={54} className="text-emerald-300 animate-bounce" />
              <span className="text-base font-black">¡Caravana Detectada!</span>
              <span className="text-xs text-emerald-100 font-mono bg-black/30 px-3 py-1.5 rounded-xl break-all max-w-xs">
                {scannedResult}
              </span>
              <span className="text-xs text-emerald-200">Abriendo expediente del novillo...</span>
            </div>
          )}

          {/* Mensaje de error amigable */}
          {cameraError && (
            <div className="absolute inset-0 bg-gray-900/95 flex flex-col items-center justify-center gap-3 text-white p-6 text-center">
              <AlertCircle size={44} className="text-amber-400" />
              <span className="text-sm font-bold text-gray-100">Acceso a la cámara</span>
              <p className="text-xs text-gray-300 max-w-xs leading-relaxed">{cameraError}</p>
              <button
                type="button"
                onClick={handleManualRetry}
                className="mt-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <RefreshCw size={14} /> Reintentar
              </button>
            </div>
          )}
        </div>

        {/* Pie con instrucciones y botón cancelar */}
        <div className="p-4 bg-keylime-wash border-t border-border-mist flex flex-col gap-3">
          <p className="text-xs text-charcoal/70 text-center font-sans">
            Apunta la cámara del teléfono hacia el <strong className="text-forest-ink">código QR</strong> de la caravana o arete del novillo.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-[14px] bg-cream-paper border border-border-mist hover:bg-mint-veil text-forest-ink text-xs font-medium transition-colors cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      </div>

      <style>{`
        @keyframes scanLine {
          0% { top: 8%; opacity: 0.3; }
          50% { opacity: 1; }
          100% { top: 90%; opacity: 0.3; }
        }
        #qr-reader video {
          object-fit: cover !important;
          width: 100% !important;
          height: 100% !important;
        }
      `}</style>
    </div>
  );
}
