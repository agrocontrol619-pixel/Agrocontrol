from django.db import models
from lots.models import Lot

class Diet(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    costo_por_kg = models.DecimalField(max_digits=10, decimal_places=2)
    descripcion = models.TextField(blank=True)

    def __str__(self):
        return self.nombre

class FeedingRecord(models.Model):
    TIPO_ALIMENTO_CHOICES = [
        ('BALANCEADO', 'Balanceado'),
        ('MELAZA', 'Melaza'),
        ('SILO', 'Silo'),
        ('HENO', 'Heno'),
        ('OTRO', 'Otro'),
    ]

    fecha = models.DateField()
    lote = models.ForeignKey(Lot, on_delete=models.CASCADE, related_name="alimentacion")
    tipo_alimento = models.CharField(
        max_length=50,
        choices=TIPO_ALIMENTO_CHOICES,
        default='BALANCEADO',
        verbose_name="Tipo de Alimento"
    )

    # Ración y Pesos en Comedero
    racion_por_animal = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Ración por Animal (kg)"
    )
    ofrecido_total = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Ofrecido Total (kg)"
    )
    rechazo_total = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        verbose_name="Rechazo / Sobrante Total (kg)"
    )
    consumo_total = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Consumo Real Total (kg)"
    )
    animales_alimentados = models.PositiveIntegerField(
        default=1,
        verbose_name="Animales Alimentados"
    )
    consumo_por_animal = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Consumo por Animal (kg)"
    )

    # Costos asociados
    costo_por_kg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        null=True,
        blank=True,
        verbose_name="Costo por kg (Bs)"
    )
    costo_total = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Costo Total Día (Bs)"
    )

    # Compatibilidad previa
    dieta = models.ForeignKey(
        Diet,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="records"
    )
    cantidad_ofrecida = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )
    rechazo = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        # Sincronización de campos de ofrecido y rechazo
        if self.ofrecido_total is None and self.cantidad_ofrecida is not None:
            self.ofrecido_total = self.cantidad_ofrecida
        elif self.cantidad_ofrecida is None and self.ofrecido_total is not None:
            self.cantidad_ofrecida = self.ofrecido_total

        if self.rechazo_total is None and self.rechazo is not None:
            self.rechazo_total = self.rechazo
        elif self.rechazo is None and self.rechazo_total is not None:
            self.rechazo = self.rechazo_total

        ofrecido = float(self.ofrecido_total or self.cantidad_ofrecida or 0)
        rechazo = float(self.rechazo_total or self.rechazo or 0)
        self.consumo_total = max(0.0, ofrecido - rechazo)

        # Foto de animales alimentados
        if not self.animales_alimentados or self.animales_alimentados <= 0:
            activos = self.lote.animales.filter(estado__in=['ACTIVO', 'ALIVE', 'VIVO']).count()
            self.animales_alimentados = activos if activos > 0 else 1

        if self.animales_alimentados > 0:
            self.consumo_por_animal = self.consumo_total / self.animales_alimentados
            if not self.racion_por_animal and ofrecido > 0:
                self.racion_por_animal = ofrecido / self.animales_alimentados

        # Cálculo de costo
        if self.costo_por_kg and float(self.costo_por_kg) > 0:
            self.costo_total = self.consumo_total * float(self.costo_por_kg)
        elif self.dieta and self.dieta.costo_por_kg:
            self.costo_total = self.consumo_total * float(self.dieta.costo_por_kg)
        else:
            self.costo_total = 0.0

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.tipo_alimento} - {self.lote.codigo} ({self.fecha})"
