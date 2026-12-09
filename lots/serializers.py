from rest_framework import serializers
from .models import Lot

class LotSerializer(serializers.ModelSerializer):
    cantidad_animales = serializers.SerializerMethodField()
    area_hectares = serializers.SerializerMethodField()
    cattle_capacity = serializers.SerializerMethodField()
    design_recommendations = serializers.SerializerMethodField()

    class Meta:
        model = Lot
        fields = '__all__'

    def get_cantidad_animales(self, obj):
        return obj.animales.filter(estado='ACTIVO').count()

    def get_area_hectares(self, obj):
        return obj.get_area_hectares()

    def get_cattle_capacity(self, obj):
        return obj.get_cattle_capacity()

    def get_design_recommendations(self, obj):
        return obj.get_design_recommendations()
