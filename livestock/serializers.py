from rest_framework import serializers
from .models import Animal, CattleOffer
from lots.serializers import LotSerializer

class CattleOfferSerializer(serializers.ModelSerializer):
    usuario_creado_username = serializers.CharField(source='usuario_creado.username', read_only=True)

    class Meta:
        model = CattleOffer
        fields = [
            'id', 'nombre', 'telefono', 'departamento', 'cantidad_cabezas',
            'edad_meses', 'peso_promedio', 'foto', 'fecha_creacion',
            'estado', 'usuario_creado', 'usuario_creado_username'
        ]
        read_only_fields = ['id', 'fecha_creacion', 'usuario_creado']


class AnimalSerializer(serializers.ModelSerializer):
    lote_detalle = LotSerializer(source='lote', read_only=True)
    peso_actual = serializers.SerializerMethodField()
    ultimo_peso = serializers.SerializerMethodField()
    peso_anterior = serializers.SerializerMethodField()
    fecha_ultimo_pesaje = serializers.SerializerMethodField()
    ganancia_total = serializers.SerializerMethodField()
    gmd_actual = serializers.SerializerMethodField()
    tendencia = serializers.SerializerMethodField()
    dias_en_finca = serializers.SerializerMethodField()
    en_retiro = serializers.SerializerMethodField()
    fecha_apta_faeno = serializers.SerializerMethodField()
    enfermo = serializers.SerializerMethodField()
    status = serializers.CharField(read_only=True)

    class Meta:
        model = Animal
        fields = '__all__'

    def _get_pesajes(self, obj):
        if not hasattr(obj, '_cached_pesajes'):
            obj._cached_pesajes = list(obj.pesajes.order_by('-fecha', '-id'))
        return obj._cached_pesajes

    def get_peso_actual(self, obj):
        pesajes = self._get_pesajes(obj)
        return float(pesajes[0].peso_actual) if pesajes else float(obj.peso_entrada)

    def get_ultimo_peso(self, obj):
        return self.get_peso_actual(obj)

    def get_peso_anterior(self, obj):
        pesajes = self._get_pesajes(obj)
        if len(pesajes) > 1:
            return float(pesajes[1].peso_actual)
        elif len(pesajes) == 1:
            return float(obj.peso_entrada)
        return None

    def get_fecha_ultimo_pesaje(self, obj):
        pesajes = self._get_pesajes(obj)
        return str(pesajes[0].fecha) if pesajes else str(obj.fecha_entrada)

    def get_ganancia_total(self, obj):
        actual = self.get_peso_actual(obj)
        return round(actual - float(obj.peso_entrada), 2)

    def get_gmd_actual(self, obj):
        pesajes = self._get_pesajes(obj)
        for p in pesajes:
            if p.gmd is not None:
                return round(float(p.gmd), 3)
        return 0.0

    def get_tendencia(self, obj):
        pesajes = self._get_pesajes(obj)
        if not pesajes:
            return 'EQUAL'
        actual = float(pesajes[0].peso_actual)
        anterior = float(pesajes[1].peso_actual) if len(pesajes) > 1 else float(obj.peso_entrada)
        if actual > anterior:
            return 'UP'
        elif actual < anterior:
            return 'DOWN'
        return 'EQUAL'

    def get_dias_en_finca(self, obj):
        from django.utils import timezone
        if obj.fecha_entrada:
            return max(0, (timezone.now().date() - obj.fecha_entrada).days)
        return 0

    def get_pesajes_count(self, obj):
        return obj.pesajes.count()

    def get_tratamientos_count(self, obj):
        return obj.tratamientos.count()

    def _get_tratamientos(self, obj):
        if not hasattr(obj, '_cached_tratamientos'):
            obj._cached_tratamientos = list(obj.tratamientos.all())
        return obj._cached_tratamientos

    def get_en_retiro(self, obj):
        if obj.estado not in ['ACTIVO', 'ALIVE']:
            return False
        from django.utils import timezone
        today = timezone.localdate()
        return any(t.fecha_apta_faeno and t.fecha_apta_faeno > today for t in self._get_tratamientos(obj))

    def get_fecha_apta_faeno(self, obj):
        if obj.estado not in ['ACTIVO', 'ALIVE']:
            return None
        from django.utils import timezone
        today = timezone.localdate()
        fechas = [t.fecha_apta_faeno for t in self._get_tratamientos(obj) if t.fecha_apta_faeno and t.fecha_apta_faeno > today]
        return str(max(fechas)) if fechas else None

    def get_enfermo(self, obj):
        if obj.estado not in ['ACTIVO', 'ALIVE']:
            return False
        from django.utils import timezone
        today = timezone.localdate()
        for t in self._get_tratamientos(obj):
            if t.en_cuarentena and (not t.fecha_fin_cuarentena or t.fecha_fin_cuarentena >= today):
                return True
            if t.estado == 'EN_CURSO' and (not t.fecha_fin_tratamiento or t.fecha_fin_tratamiento > today):
                return True
        return False
