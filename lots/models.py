import math
from django.db import models
from django.conf import settings


def _geojson_area_hectares(geojson_data):
    """
    Calcula el área en hectáreas de un polígono GeoJSON (EPSG:4326) proyectando
    las coordenadas a metros (Web Mercator / esférico geodésico).
    """
    if not geojson_data or not isinstance(geojson_data, dict):
        return 0.0

    geom = geojson_data.get('geometry', geojson_data)
    if geom.get('type') != 'Polygon':
        return 0.0

    coords = geom.get('coordinates') or []
    if not coords or not coords[0] or len(coords[0]) < 3:
        return 0.0

    ring = coords[0]
    # Fórmula geodésica esférica de área (equivalente a Turf / Leaflet.GeometryUtil)
    R = 6378137.0
    total = 0.0
    n = len(ring)
    for i in range(n):
        lon1, lat1 = math.radians(ring[i][0]), math.radians(ring[i][1])
        lon2, lat2 = math.radians(ring[(i + 1) % n][0]), math.radians(ring[(i + 1) % n][1])
        total += (lon2 - lon1) * (2 + math.sin(lat1) + math.sin(lat2))
    area_m2 = abs(total * R * R / 2.0)
    return round(area_m2 / 10000.0, 2)


class Farm(models.Model):
    nombre = models.CharField(max_length=120)
    ubicacion = models.CharField(max_length=120, blank=True)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="farms",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.nombre} ({self.owner.username})"


class Lot(models.Model):
    STATUS_CHOICES = [
        ('PLANIFICADO', 'Planificado'),
        ('ACTIVO', 'Activo'),
        ('FINALIZADO', 'Finalizado'),
        ('CERRADO', 'Cerrado'),
    ]

    codigo = models.CharField(max_length=50, unique=True)
    nombre = models.CharField(max_length=100)
    fecha_inicio = models.DateField(null=True, blank=True)
    fecha_estimada_fin = models.DateField(null=True, blank=True)
    fecha_cierre = models.DateField(null=True, blank=True)
    estado = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PLANIFICADO')
    corral = models.CharField(max_length=50, blank=True)
    observaciones = models.TextField(blank=True)
    polygon = models.JSONField(null=True, blank=True, verbose_name="Polígono GeoJSON")
    stocking_rate = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        default=330.00,
        verbose_name="Tasa de Carga (Cab/ha)",
    )
    farm = models.ForeignKey(Farm, on_delete=models.CASCADE, null=True, blank=True, related_name="lotes")
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="lotes",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def get_area_hectares(self):
        if not self.polygon:
            return 0.0
        # Si en el futuro usa GeoDjango PolygonField, soporta .transform(3857)
        if hasattr(self.polygon, 'transform'):
            geom = self.polygon.transform(3857, clone=True)
            return round(geom.area / 10000.0, 2)
        return _geojson_area_hectares(self.polygon)

    def get_cattle_capacity(self):
        area = self.get_area_hectares()
        rate = float(self.stocking_rate or 0)
        return round(area * rate, 2)

    def get_design_recommendations(self):
        """
        Calcula la distribución recomendada de corrales, frente de comedero (40-50 cm/cab)
        y frente de bebedero (5-8 cm/cab) según la capacidad estimada del lote.
        """
        cap = int(round(self.get_cattle_capacity()))
        if cap <= 0:
            return {
                'corrales_min': 0,
                'corrales_max': 0,
                'corrales_recomendados': 0,
                'cabezas_por_corral': 0,
                'comedero_min_m': 0.0,
                'comedero_max_m': 0.0,
                'bebedero_min_m': 0.0,
                'bebedero_max_m': 0.0,
            }

        corrales_min = max(1, math.ceil(cap / 100))
        corrales_max = max(1, math.ceil(cap / 50))
        corrales_recomendados = max(1, math.ceil(cap / 80)) if cap > 100 else 1
        cabezas_por_corral = math.ceil(cap / corrales_recomendados)

        return {
            'corrales_min': corrales_min,
            'corrales_max': corrales_max,
            'corrales_recomendados': corrales_recomendados,
            'cabezas_por_corral': cabezas_por_corral,
            'comedero_min_m': round(cap * 0.40, 1),
            'comedero_max_m': round(cap * 0.50, 1),
            'bebedero_min_m': round(cap * 0.05, 2),
            'bebedero_max_m': round(cap * 0.08, 2),
        }

    def __str__(self):
        return f"{self.codigo} - {self.nombre}"
