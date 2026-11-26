from django.db import models
from django.conf import settings


class Farm(models.Model):
    nombre = models.CharField(max_length=120)
    ubicacion = models.CharField(max_length=120, blank=True)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="farms",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.nombre} ({self.owner.username})"


class Lot(models.Model):
    STATUS_CHOICES = [
        ('PLANIFICADO', 'Planificado'),
        ('ACTIVO', 'Activo'),
        ('FINALIZADO', 'Finalizado'),
        ('CERRADO', 'Cerrado'),
    ]

    codigo = models.CharField(max_length=50, unique=True)
    nombre = models.CharField(max_length=100)
    fecha_inicio = models.DateField(null=True, blank=True)
    fecha_estimada_fin = models.DateField(null=True, blank=True)
    fecha_cierre = models.DateField(null=True, blank=True)
    estado = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PLANIFICADO')
    corral = models.CharField(max_length=50, blank=True)
    observaciones = models.TextField(blank=True)
    farm = models.ForeignKey(Farm, on_delete=models.CASCADE, null=True, blank=True, related_name="lotes")
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="lotes",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.codigo} - {self.nombre}"
