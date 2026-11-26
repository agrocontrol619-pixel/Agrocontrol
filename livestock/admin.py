from django.contrib import admin
from .models import Animal, CattleOffer

@admin.register(Animal)
class AnimalAdmin(admin.ModelAdmin):
    list_display = ('arete', 'raza', 'peso_entrada', 'fecha_entrada', 'estado', 'lote')
    list_filter = ('estado', 'raza', 'lote')
    search_fields = ('arete', 'origen')

@admin.register(CattleOffer)
class CattleOfferAdmin(admin.ModelAdmin):
    list_display = ('id', 'nombre', 'telefono', 'departamento', 'cantidad_cabezas', 'edad_meses', 'peso_promedio', 'estado', 'fecha_creacion')
    list_filter = ('estado', 'departamento', 'fecha_creacion')
    search_fields = ('nombre', 'telefono', 'departamento')
    list_editable = ('estado',)

