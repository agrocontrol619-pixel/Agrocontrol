from rest_framework import serializers


class CostBreakdownItemSerializer(serializers.Serializer):
    label = serializers.CharField()
    total = serializers.DecimalField(max_digits=14, decimal_places=2)


class FinancialSummarySerializer(serializers.Serializer):
    month = serializers.IntegerField()
    year = serializers.IntegerField()
    precio_promedio_kg = serializers.DecimalField(max_digits=10, decimal_places=2)
    total_costos = serializers.DecimalField(max_digits=12, decimal_places=2)
    costo_alimentacion = serializers.DecimalField(max_digits=12, decimal_places=2)
    costo_sanidad = serializers.DecimalField(max_digits=12, decimal_places=2)
    inversion_compra = serializers.DecimalField(max_digits=14, decimal_places=2)
    inversion_total = serializers.DecimalField(max_digits=14, decimal_places=2)
    valor_ganado = serializers.DecimalField(max_digits=14, decimal_places=2)
    balance_neto = serializers.DecimalField(max_digits=14, decimal_places=2)
    roi_percent = serializers.DecimalField(max_digits=8, decimal_places=2)
    status = serializers.ChoiceField(choices=['GANANCIA', 'PERDIDA'])
    has_costs = serializers.BooleanField()
    active_animals_count = serializers.IntegerField()
    cost_breakdown = CostBreakdownItemSerializer(many=True)


class LotWeightReportSerializer(serializers.Serializer):
    lote = serializers.CharField()
    codigo = serializers.CharField()
    peso_promedio = serializers.DecimalField(max_digits=8, decimal_places=2)
    cantidad_animales = serializers.IntegerField()


class GmdTrendPointSerializer(serializers.Serializer):
    periodo = serializers.CharField()
    gmd_promedio = serializers.DecimalField(max_digits=6, decimal_places=3)
    meta_gmd = serializers.DecimalField(max_digits=6, decimal_places=3)


class LotIcaItemSerializer(serializers.Serializer):
    codigo = serializers.CharField()
    lote = serializers.CharField()
    consumo_kg = serializers.DecimalField(max_digits=12, decimal_places=2)
    ganancia_kg = serializers.DecimalField(max_digits=12, decimal_places=2)
    ica = serializers.DecimalField(max_digits=8, decimal_places=2, allow_null=True)
    costo_alimentacion = serializers.DecimalField(max_digits=12, decimal_places=2)


class AnimalGmdRankSerializer(serializers.Serializer):
    arete = serializers.CharField()
    raza = serializers.CharField()
    lote = serializers.CharField()
    peso_actual = serializers.DecimalField(max_digits=8, decimal_places=2)
    gmd = serializers.DecimalField(max_digits=6, decimal_places=3)


class ZootechnicalReportSerializer(serializers.Serializer):
    gmd_trend = GmdTrendPointSerializer(many=True)
    lot_ica = LotIcaItemSerializer(many=True)
    top_animals = AnimalGmdRankSerializer(many=True)
    lagging_animals = AnimalGmdRankSerializer(many=True)


class WithdrawalAnimalSerializer(serializers.Serializer):
    arete = serializers.CharField()
    lote = serializers.CharField()
    producto = serializers.CharField()
    fecha_tratamiento = serializers.DateField()
    fecha_apta_faeno = serializers.DateField()
    dias_restantes = serializers.IntegerField()


class PastureOccupancySerializer(serializers.Serializer):
    lot_id = serializers.IntegerField()
    codigo = serializers.CharField()
    lote = serializers.CharField()
    estado = serializers.CharField()
    area_hectares = serializers.DecimalField(max_digits=10, decimal_places=2)
    cattle_capacity = serializers.DecimalField(max_digits=10, decimal_places=2)
    cantidad_animales = serializers.IntegerField()
    ocupacion_pct = serializers.DecimalField(max_digits=7, decimal_places=1)


class HealthAndPasturesReportSerializer(serializers.Serializer):
    active_animals_count = serializers.IntegerField()
    aptos_count = serializers.IntegerField()
    en_retiro_count = serializers.IntegerField()
    enfermos_count = serializers.IntegerField(default=0)
    muertos_count = serializers.IntegerField(default=0)
    withdrawal_animals = WithdrawalAnimalSerializer(many=True)
    pasture_occupancy = PastureOccupancySerializer(many=True)
