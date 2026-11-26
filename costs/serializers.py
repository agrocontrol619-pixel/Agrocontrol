from rest_framework import serializers
from .models import CostCategory, CostRecord

class CostCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = CostCategory
        fields = '__all__'

class CostRecordSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    lote_codigo = serializers.CharField(source='lote.codigo', read_only=True)
    animal_arete = serializers.CharField(source='animal.arete', read_only=True)

    class Meta:
        model = CostRecord
        fields = '__all__'
