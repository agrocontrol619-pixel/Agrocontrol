from rest_framework import serializers
from .models import VeterinaryProduct, Treatment

class VeterinaryProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = VeterinaryProduct
        fields = '__all__'

class TreatmentSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    principio_activo = serializers.CharField(source='producto.principio_activo', read_only=True)
    dias_retiro = serializers.IntegerField(source='producto.dias_retiro', read_only=True)
    animal_arete = serializers.CharField(source='animal.arete', read_only=True)
    lote_id = serializers.IntegerField(source='animal.lote_id', read_only=True)
    lote_nombre = serializers.CharField(source='animal.lote.nombre', read_only=True)

    class Meta:
        model = Treatment
        fields = '__all__'
