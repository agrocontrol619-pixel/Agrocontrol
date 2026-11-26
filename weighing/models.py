from django.db import models
from livestock.models import Animal

class Weighing(models.Model):
    animal = models.ForeignKey(Animal, on_delete=models.CASCADE, related_name="pesajes")
    fecha = models.DateField()
    peso_anterior = models.DecimalField(max_digits=7, decimal_places=2, null=True, blank=True)
    peso_actual = models.DecimalField(max_digits=7, decimal_places=2)
    dias_periodo = models.PositiveIntegerField(null=True, blank=True)
    ganancia_peso = models.DecimalField(max_digits=7, decimal_places=2, null=True, blank=True)
    gmd = models.DecimalField(max_digits=6, decimal_places=3, null=True, blank=True, verbose_name="Ganancia Media Diaria")
    meta_gmd = models.DecimalField(max_digits=6, decimal_places=3, default=1.000)

    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.pk:
            # Es un pesaje nuevo
            ultimo_pesaje = Weighing.objects.filter(animal=self.animal).order_by('-fecha').first()
            
            if ultimo_pesaje:
                self.peso_anterior = ultimo_pesaje.peso_actual
                fecha_anterior = ultimo_pesaje.fecha
            else:
                self.peso_anterior = self.animal.peso_entrada
                fecha_anterior = self.animal.fecha_entrada
                
            delta = (self.fecha - fecha_anterior).days
            self.dias_periodo = delta if delta > 0 else 0
            
            if self.peso_anterior and self.peso_actual:
                self.ganancia_peso = float(self.peso_actual) - float(self.peso_anterior)
                if self.dias_periodo > 0:
                    self.gmd = self.ganancia_peso / self.dias_periodo
                else:
                    self.gmd = 0
                    
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Pesaje {self.animal.arete} - {self.fecha}"
