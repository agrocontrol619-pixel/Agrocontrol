from django.db import models
from lots.models import Lot
from livestock.models import Animal

class CostCategory(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    
    def __str__(self):
        return self.nombre

class CostRecord(models.Model):
    fecha = models.DateField()
    categoria = models.ForeignKey(CostCategory, on_delete=models.RESTRICT)
    monto = models.DecimalField(max_digits=12, decimal_places=2)
    descripcion = models.CharField(max_length=255)
    
    # Un costo puede estar asociado a un Lote, a un Animal, o ser general
    lote = models.ForeignKey(Lot, on_delete=models.CASCADE, null=True, blank=True, related_name="costos_adicionales")
    animal = models.ForeignKey(Animal, on_delete=models.CASCADE, null=True, blank=True, related_name="costos_adicionales")
    owner = models.ForeignKey('users.User', on_delete=models.CASCADE, null=True, blank=True, related_name="costos")

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.categoria.nombre} - {self.monto} ({self.fecha})"
