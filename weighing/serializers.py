from rest_framework import serializers
from .models import Weighing

class WeighingSerializer(serializers.ModelSerializer):
    animal_arete   = serializers.CharField(source='animal.arete', read_only=True)
    # Para el Dashboard: agrupar GMD por lote del animal
    lote_nombre    = serializers.SerializerMethodField()
    lote_id        = serializers.SerializerMethodField()

    class Meta:
        model = Weighing
        fields = '__all__'

    def get_lote_nombre(self, obj):
        if obj.animal and obj.animal.lote:
            return obj.animal.lote.nombre
        return None

    def get_lote_id(self, obj):
        if obj.animal and obj.animal.lote:
            return obj.animal.lote.id
        return None
