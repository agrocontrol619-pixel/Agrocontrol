import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw';
import 'leaflet-draw/dist/leaflet.draw.css';
import turfArea from '@turf/area';
import { MapPin, Layers, Search, Loader2 } from 'lucide-react';
import SubmitButton from './SubmitButton';

const SANTA_CRUZ_COORDS = [-17.783, -63.182];

/**
 * Componente MapDrawer con capa satelital Esri World Imagery, etiquetas de localidades,
 * buscador geográfico en Bolivia (departamento, provincia, municipio, localidad)
 * y herramienta de dibujo de polígonos.
 */
export default function MapDrawer({
  initialPolygon = null,
  initialStockingRate = 330,
  readOnly = false,
  hideSaveButton = false,
  height = '440px',
  onSave,
  onChange,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const drawnItemsRef = useRef(null);

  const [polygonGeoJson, setPolygonGeoJson] = useState(initialPolygon);
  const [areaHectares, setAreaHectares] = useState(() => {
    if (!initialPolygon) return 0;
    try {
      return Number((turfArea(initialPolygon) / 10000).toFixed(2));
    } catch {
      return 0;
    }
  });
  const [stockingRate, setStockingRate] = useState(initialStockingRate ?? 330);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  // Estado del buscador de ubicación (departamento, provincia, municipio, localidad)
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchError, setSearchError] = useState('');
  const [activeLocationLabel, setActiveLocationLabel] = useState('Santa Cruz, BO');

  const capacityNum = Math.round(areaHectares * (parseFloat(stockingRate) || 0));
  const estimatedCapacity = String(capacityNum);

  // Recomendaciones de diseño y distribución de corrales
  const corralesSugeridos = capacityNum > 100 ? Math.ceil(capacityNum / 80) : capacityNum > 0 ? 1 : 0;
  const cabezasPorCorral = corralesSugeridos > 0 ? Math.ceil(capacityNum / corralesSugeridos) : 0;
  const comederoMin = (capacityNum * 0.40).toFixed(1);
  const comederoMax = (capacityNum * 0.50).toFixed(1);
  const bebederoMin = (capacityNum * 0.05).toFixed(2);
  const bebederoMax = (capacityNum * 0.08).toFixed(2);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: SANTA_CRUZ_COORDS,
      zoom: 14,
      maxZoom: 22,
      zoomControl: !readOnly,
      attributionControl: false,
    });
    mapInstanceRef.current = map;

    // Capa Satelital Google Hybrid (alta resolución para parcelas pequeñas)
    const googleHybrid = L.tileLayer(
      'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
      { maxNativeZoom: 20, maxZoom: 22 }
    );

    // Capa Satelital Esri World Imagery + etiquetas (con maxNativeZoom para no perder imagen al acercar)
    const esriImagery = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxNativeZoom: 17, maxZoom: 22 }
    );
    const esriLabels = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxNativeZoom: 16, maxZoom: 22, opacity: 0.85 }
    );
    const esriGroup = L.layerGroup([esriImagery, esriLabels]);

    googleHybrid.addTo(map);

    if (!readOnly) {
      L.control.layers(
        {
          'Satélite Google (Alta Res.)': googleHybrid,
          'Satélite Esri': esriGroup,
        },
        null,
        { position: 'topright' }
      ).addTo(map);
    }

    const drawnItems = new L.FeatureGroup();
    drawnItemsRef.current = drawnItems;
    map.addLayer(drawnItems);

    // Cargar polígono inicial si existe
    if (initialPolygon) {
      try {
        const geoLayer = L.geoJSON(initialPolygon, {
          style: {
            color: '#10b981',
            weight: 3,
            fillColor: '#059669',
            fillOpacity: 0.3,
          },
        });
        geoLayer.eachLayer((layer) => drawnItems.addLayer(layer));
        const bounds = drawnItems.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [24, 24] });
        }
      } catch (err) {
        console.error('Error cargando polígono inicial:', err);
      }
    }

    // Herramientas de dibujo si no es solo lectura
    if (!readOnly) {
      // Traducir textos de Leaflet Draw al español
      L.drawLocal.draw.toolbar.actions.title = 'Cancelar dibujo';
      L.drawLocal.draw.toolbar.actions.text = 'Cancelar';
      L.drawLocal.draw.toolbar.finish.title = 'Finalizar polígono';
      L.drawLocal.draw.toolbar.finish.text = 'Finalizar';
      L.drawLocal.draw.toolbar.undo.title = 'Borrar último punto';
      L.drawLocal.draw.toolbar.undo.text = 'Deshacer punto';
      L.drawLocal.draw.handlers.polygon.tooltip.start = 'Haz clic para marcar el primer vértice';
      L.drawLocal.draw.handlers.polygon.tooltip.cont = 'Haz clic para seguir marcando el borde';
      L.drawLocal.draw.handlers.polygon.tooltip.end = 'Haz clic en el primer punto o presiona "Finalizar"';

      const drawControl = new L.Control.Draw({
        position: 'topleft',
        edit: {
          featureGroup: drawnItems,
          remove: true,
        },
        draw: {
          polygon: {
            allowIntersection: true,
            showArea: false,
            shapeOptions: {
              color: '#10b981',
              weight: 3,
              fillColor: '#059669',
              fillOpacity: 0.35,
            },
          },
          polyline: false,
          rectangle: {
            showArea: false,
            shapeOptions: {
              color: '#10b981',
              weight: 3,
              fillColor: '#059669',
              fillOpacity: 0.35,
            },
          },
          circle: false,
          marker: false,
          circlemarker: false,
        },
      });
      map.addControl(drawControl);

      const syncLayerToState = () => {
        const layers = drawnItems.getLayers();
        if (layers.length === 0) {
          setPolygonGeoJson(null);
          setAreaHectares(0);
          return;
        }
        const geo = layers[0].toGeoJSON();
        setPolygonGeoJson(geo);
        try {
          const ha = Number((turfArea(geo) / 10000).toFixed(2));
          setAreaHectares(ha);
        } catch {
          setAreaHectares(0);
        }
      };

      map.on(L.Draw.Event.DRAWSTART, () => {
        setIsDrawing(true);
      });

      map.on(L.Draw.Event.DRAWSTOP, () => {
        setIsDrawing(false);
      });

      map.on(L.Draw.Event.CREATED, (e) => {
        drawnItems.clearLayers();
        drawnItems.addLayer(e.layer);
        setIsDrawing(false);
        syncLayerToState();
      });

      map.on(L.Draw.Event.EDITED, () => {
        syncLayerToState();
      });

      map.on(L.Draw.Event.DELETED, () => {
        syncLayerToState();
      });
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [readOnly, initialPolygon]);

  const handleSearchLocation = async (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    setSearching(true);
    setSearchError('');
    setSearchResults([]);

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=bo&limit=5&addressdetails=1&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, {
        headers: { 'Accept-Language': 'es' },
      });
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        setSearchError('No se encontraron resultados en Bolivia. Prueba otro municipio o localidad.');
      } else {
        setSearchResults(data);
        // Mover automáticamente al primer resultado si hay coincidencia clara
        if (data.length === 1) {
          selectLocation(data[0]);
        }
      }
    } catch (err) {
      console.error('Error buscando ubicación:', err);
      setSearchError('Error de conexión al buscar la ubicación.');
    } finally {
      setSearching(false);
    }
  };

  const selectLocation = (place) => {
    const map = mapInstanceRef.current;
    if (!map || !place) return;

    const lat = parseFloat(place.lat);
    const lon = parseFloat(place.lon);
    if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
      if (place.boundingbox && place.boundingbox.length === 4) {
        const [south, north, west, east] = place.boundingbox.map(Number);
        map.fitBounds(
          [
            [south, west],
            [north, east],
          ],
          { maxZoom: 15, padding: [20, 20] }
        );
      } else {
        map.flyTo([lat, lon], 14, { duration: 1.2 });
      }
    }

    const shortName = String(place.display_name || '').split(',').slice(0, 2).join(', ');
    if (shortName) setActiveLocationLabel(shortName);
    setSearchResults([]);
  };

  const handleSaveClick = async () => {
    if (!polygonGeoJson || !onSave) return;
    setIsSubmitting(true);
    try {
      await onSave({
        polygon: polygonGeoJson.geometry || polygonGeoJson,
        stocking_rate: parseFloat(stockingRate) || 330,
        area_hectares: areaHectares,
        cattle_capacity: Number(estimatedCapacity),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!onChange) return;
    onChange({
      polygon: polygonGeoJson ? (polygonGeoJson.geometry || polygonGeoJson) : null,
      stocking_rate: parseFloat(stockingRate) || 330,
      area_hectares: areaHectares,
    });
  }, [polygonGeoJson, stockingRate, areaHectares, onChange]);

  return (
    <div className="space-y-3">
      {/* Buscador de Departamento, Provincia, Municipio o Localidad (solo modo edición) */}
      {!readOnly && (
        <div className="relative z-30">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSearchLocation(e);
                  }
                }}
                placeholder="Buscar departamento, provincia, municipio o localidad (ej. Vallegrande, Montero, Trinidad)..."
                style={{ paddingLeft: '2.5rem' }}
                className="w-full py-2.5 pr-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
            <button
              type="button"
              onClick={handleSearchLocation}
              disabled={searching}
              className="btn btn-primary px-5 py-2.5 text-sm shrink-0"
            >
              {searching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
              <span>{searching ? 'Buscando...' : 'Buscar Zona'}</span>
            </button>
          </div>

          {searchError && (
            <p className="text-xs text-red-600 mt-1.5 mb-0">{searchError}</p>
          )}

          {searchResults.length > 0 && (
            <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl divide-y divide-slate-100 max-h-56 overflow-y-auto z-40">
              {searchResults.map((place) => (
                <button
                  key={place.place_id}
                  type="button"
                  onClick={() => selectLocation(place)}
                  className="w-full text-left px-4 py-2.5 hover:bg-emerald-50 flex items-start gap-2.5 transition-colors cursor-pointer"
                >
                  <MapPin size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {place.display_name}
                    </div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                      {place.type || 'Ubicación'}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Mapa Satelital libre de obstrucciones */}
        <div className={`${readOnly ? 'lg:col-span-12' : 'lg:col-span-8'} relative w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900`}>
          <div
            ref={mapContainerRef}
            style={{ height, width: '100%' }}
            className="z-10"
          />

          {/* Badge discreto en modo solo lectura */}
          {readOnly && areaHectares > 0 && (
            <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-md border border-slate-200 rounded-lg px-3 py-1.5 shadow-sm flex items-center gap-2 text-xs font-bold text-slate-900">
              <Layers size={14} className="text-emerald-600" />
              <span>{areaHectares} ha · {estimatedCapacity} cab</span>
            </div>
          )}
        </div>

        {/* Panel lateral de Cálculo de Área y Capacidad (solo en modo edición, no tapa el mapa) */}
        {!readOnly && (
          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5 shrink-0">
                  <MapPin size={14} /> Medición
                </span>
                <span className="text-xs font-semibold text-slate-500 truncate" title={activeLocationLabel}>
                  {activeLocationLabel}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm bg-white p-3 rounded-lg border border-slate-200">
                <span className="text-slate-600 font-medium">Área del terreno:</span>
                <span className="font-bold text-slate-900">{areaHectares} ha</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Tasa de Carga (Cab/ha)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={stockingRate}
                  onChange={(e) => setStockingRate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-sm font-semibold text-slate-900"
                />
              </div>

              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-center">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Capacidad estimada
                </span>
                <span className="block text-xl font-bold text-slate-900 mt-0.5">
                  {estimatedCapacity} Cabezas
                </span>
              </div>

              {capacityNum > 0 && (
                <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2 text-xs">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Distribución y Diseño Recomendado
                  </span>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600">Corrales (50–100 cab):</span>
                    <span className="font-bold text-slate-900 text-right">
                      {corralesSugeridos} {corralesSugeridos === 1 ? 'corral' : 'corrales'} (~{cabezasPorCorral} c/u)
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600">Frente comedero (40–50 cm):</span>
                    <span className="font-bold text-slate-900 text-right">
                      {comederoMin}–{comederoMax} m
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600">Bebederos (5–8 cm/cab):</span>
                    <span className="font-bold text-slate-900 text-right">
                      {bebederoMin}–{bebederoMax} m
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 pt-2">
              {onSave && !hideSaveButton && (
                <SubmitButton
                  type="button"
                  onClick={handleSaveClick}
                  isSubmitting={isSubmitting}
                  label="Guardar Terreno"
                  loadingLabel="Guardando terreno..."
                  className={`w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 ${
                    !polygonGeoJson ? 'opacity-50 pointer-events-none' : ''
                  }`}
                />
              )}

              {!polygonGeoJson && (
                <p className="text-[11px] text-slate-600 text-center m-0 leading-snug">
                  {isDrawing
                    ? 'Trazando: marca todos los vértices que necesites y haz clic en el primer punto o en "Finalizar" para cerrar.'
                    : 'Usa el ícono de polígono arriba a la izquierda para marcar los vértices.'}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
