from rest_framework import serializers
from .models import VeterinaryProduct, Treatment, TreatmentDose


class VeterinaryProductSerializer(serializers.ModelSerializer):
    porcentaje_stock = serializers.SerializerMethodField()
    stock_critico = serializers.SerializerMethodField()

    class Meta:
        model = VeterinaryProduct
        fields = '__all__'

    def get_porcentaje_stock(self, obj):
        max_val = float(obj.stock_maximo or 100)
        if max_val <= 0:
            return 0
        pct = (float(obj.stock_actual or 0) / max_val) * 100
        return round(min(100.0, max(0.0, pct)), 1)

    def get_stock_critico(self, obj):
        return float(obj.stock_actual or 0) <= float(obj.stock_minimo or 0)


class TreatmentDoseSerializer(serializers.ModelSerializer):
    medicamento_display = serializers.SerializerMethodField()
    dias_retiro_medicamento = serializers.SerializerMethodField()

    class Meta:
        model = TreatmentDose
        fields = '__all__'

    def get_medicamento_display(self, obj):
        if obj.medicamento:
            return obj.medicamento.nombre
        return obj.medicamento_nombre or 'Medicamento'

    def get_dias_retiro_medicamento(self, obj):
        if obj.medicamento:
            return obj.medicamento.dias_retiro
        return 0


class TreatmentSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    principio_activo = serializers.CharField(source='producto.principio_activo', read_only=True)
    dias_retiro = serializers.SerializerMethodField()
    animal_arete = serializers.CharField(source='animal.arete', read_only=True)
    lote_id = serializers.IntegerField(source='animal.lote_id', read_only=True)
    lote_nombre = serializers.CharField(source='animal.lote.nombre', read_only=True)
    cuarentena_activa = serializers.SerializerMethodField()
    tratamiento_estado = serializers.SerializerMethodField()
    en_retiro = serializers.SerializerMethodField()
    dosis_aplicadas = TreatmentDoseSerializer(many=True, read_only=True)

    class Meta:
        model = Treatment
        fields = '__all__'

    def get_dias_retiro(self, obj):
        return obj.get_effective_retiro_days()

    def get_en_retiro(self, obj):
        from django.utils import timezone
        return bool(obj.fecha_apta_faeno and obj.fecha_apta_faeno > timezone.localdate())

    def get_cuarentena_activa(self, obj):
        if not obj.en_cuarentena:
            return False
        if not obj.fecha_fin_cuarentena:
            return True
        from django.utils import timezone
        return obj.fecha_fin_cuarentena >= timezone.localdate()

    def get_tratamiento_estado(self, obj):
        if obj.estado == 'FINALIZADO':
            return 'FINALIZADO'
        if not obj.fecha_fin_tratamiento:
            return obj.estado or 'EN_CURSO'
        from django.utils import timezone
        return 'FINALIZADO' if timezone.localdate() >= obj.fecha_fin_tratamiento else 'EN_CURSO'
