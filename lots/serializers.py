from rest_framework import serializers
from .models import Lot

class LotSerializer(serializers.ModelSerializer):
    # Podremos agregar campos calculados posteriormente, por ejemplo cantidad de animales
    cantidad_animales = serializers.SerializerMethodField()

    class Meta:
        model = Lot
        fields = '__all__'

    def get_cantidad_animales(self, obj):
        # Cuenta los animales asociados a este lote cuyo estado es ACTIVO
        return obj.animales.filter(estado='ACTIVO').count()
