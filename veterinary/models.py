from django.db import models
from livestock.models import Animal

class VeterinaryProduct(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    principio_activo = models.CharField(max_length=100, blank=True)
    dias_retiro = models.PositiveIntegerField(default=0, help_text="Días de retiro antes de faena")
    costo_unitario = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    stock_actual = models.DecimalField(max_digits=10, decimal_places=2, default=100)
    stock_minimo = models.DecimalField(max_digits=10, decimal_places=2, default=20)
    stock_maximo = models.DecimalField(max_digits=10, decimal_places=2, default=100)
    unidad = models.CharField(max_length=20, default='ml')
    dosis_por_animal = models.CharField(max_length=50, default='1 ml / 50 kg')
    fecha_vencimiento = models.DateField(null=True, blank=True)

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
    duracion_dias = models.PositiveIntegerField(null=True, blank=True, verbose_name="Duración del tratamiento (días)")
    fecha_fin_tratamiento = models.DateField(null=True, blank=True, verbose_name="Fin del tratamiento")
    en_cuarentena = models.BooleanField(default=False, verbose_name="En Cuarentena")
    fecha_fin_cuarentena = models.DateField(null=True, blank=True, verbose_name="Fin de Cuarentena")
    observaciones = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    import datetime

    def save(self, *args, **kwargs):
        from datetime import timedelta
        if self.producto and self.producto.dias_retiro > 0:
            self.fecha_apta_faeno = self.fecha + timedelta(days=self.producto.dias_retiro)
        else:
            self.fecha_apta_faeno = self.fecha

        if self.duracion_dias and int(self.duracion_dias) > 0:
            self.fecha_fin_tratamiento = self.fecha + timedelta(days=int(self.duracion_dias))
        else:
            self.fecha_fin_tratamiento = None

        super().save(*args, **kwargs)

    def __str__(self):
        return f"Tratamiento {self.animal.arete} - {self.fecha}"
