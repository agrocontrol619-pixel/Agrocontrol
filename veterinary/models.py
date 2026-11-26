from django.db import models
from livestock.models import Animal

class VeterinaryProduct(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    principio_activo = models.CharField(max_length=100, blank=True)
    dias_retiro = models.PositiveIntegerField(default=0, help_text="Días de retiro antes de faena")
    costo_unitario = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def __str__(self):
        return self.nombre

class Treatment(models.Model):
    fecha = models.DateField()
    animal = models.ForeignKey(Animal, on_delete=models.CASCADE, related_name="tratamientos")
    sintomatologia = models.TextField(blank=True)
    diagnostico = models.CharField(max_length=200)
    producto = models.ForeignKey(VeterinaryProduct, on_delete=models.RESTRICT)
    dosis = models.CharField(max_length=50)
    via_administracion = models.CharField(max_length=50, blank=True)
    costo_tratamiento = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Calculado automáticamente (fecha + días retiro del producto)
    fecha_apta_faeno = models.DateField(null=True, blank=True)
    observaciones = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    import datetime

    def save(self, *args, **kwargs):
        if self.producto and self.producto.dias_retiro > 0:
            from datetime import timedelta
            self.fecha_apta_faeno = self.fecha + timedelta(days=self.producto.dias_retiro)
        else:
            self.fecha_apta_faeno = self.fecha
            
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Tratamiento {self.animal.arete} - {self.fecha}"
