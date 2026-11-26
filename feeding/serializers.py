from rest_framework import serializers
from .models import Diet, FeedingRecord

class DietSerializer(serializers.ModelSerializer):
    class Meta:
        model = Diet
        fields = '__all__'

class FeedingRecordSerializer(serializers.ModelSerializer):
    dieta_nombre = serializers.SerializerMethodField()
    lote_codigo = serializers.CharField(source='lote.codigo', read_only=True)
    lote_nombre = serializers.CharField(source='lote.nombre', read_only=True)
    tipo_alimento_display = serializers.CharField(source='get_tipo_alimento_display', read_only=True)

    class Meta:
        model = FeedingRecord
        fields = '__all__'

    def get_dieta_nombre(self, obj):
        if obj.dieta:
            return obj.dieta.nombre
        return obj.get_tipo_alimento_display()
