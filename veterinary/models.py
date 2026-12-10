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
    ESTADO_CHOICES = [
        ('EN_CURSO', 'En Curso'),
        ('FINALIZADO', 'Finalizado'),
    ]

    fecha = models.DateField()
    fecha_inicio = models.DateField(null=True, blank=True)
    animal = models.ForeignKey(Animal, on_delete=models.CASCADE, related_name="tratamientos")
    sintomatologia = models.TextField(blank=True)
    diagnostico = models.CharField(max_length=200)
    enfermedad_o_motivo = models.CharField(max_length=200, blank=True, default='')
    producto = models.ForeignKey(VeterinaryProduct, on_delete=models.RESTRICT)
    dosis = models.CharField(max_length=50)
    via_administracion = models.CharField(max_length=50, blank=True)
    costo_tratamiento = models.DecimalField(max_digits=10, decimal_places=2)
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='EN_CURSO')
    dias_retiro = models.PositiveIntegerField(null=True, blank=True)
    
    # Calculado automáticamente (última dosis + días retiro)
    fecha_apta_faeno = models.DateField(null=True, blank=True)
    duracion_dias = models.PositiveIntegerField(null=True, blank=True, verbose_name="Duración del tratamiento (días)")
    fecha_fin_tratamiento = models.DateField(null=True, blank=True, verbose_name="Fin del tratamiento")
    en_cuarentena = models.BooleanField(default=False, verbose_name="En Cuarentena")
    fecha_fin_cuarentena = models.DateField(null=True, blank=True, verbose_name="Fin de Cuarentena")
    observaciones = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def get_effective_retiro_days(self, latest_dose=None):
        if self.dias_retiro is not None:
            return int(self.dias_retiro)
        if latest_dose and latest_dose.medicamento and latest_dose.medicamento.dias_retiro:
            return int(latest_dose.medicamento.dias_retiro)
        if self.producto and self.producto.dias_retiro:
            return int(self.producto.dias_retiro)
        return 0

    def recalcular_retiro(self, save=True):
        from datetime import timedelta
        latest_dose = self.dosis_aplicadas.order_by('-fecha_aplicacion', '-id').first() if self.pk else None
        base_date = latest_dose.fecha_aplicacion if latest_dose else (self.fecha_inicio or self.fecha)
        retiro_days = self.get_effective_retiro_days(latest_dose=latest_dose)
        if base_date:
            self.fecha_apta_faeno = base_date + timedelta(days=retiro_days) if retiro_days > 0 else base_date
        if save and self.pk:
            Treatment.objects.filter(pk=self.pk).update(fecha_apta_faeno=self.fecha_apta_faeno)

    def save(self, *args, **kwargs):
        from datetime import timedelta
        from django.utils import timezone

        if not self.fecha_inicio:
            self.fecha_inicio = self.fecha
        if not self.enfermedad_o_motivo and self.diagnostico:
            self.enfermedad_o_motivo = self.diagnostico

        base_start = self.fecha_inicio or self.fecha
        if self.fecha_fin_tratamiento and base_start:
            delta = (self.fecha_fin_tratamiento - base_start).days
            if delta >= 0:
                self.duracion_dias = delta
        elif self.duracion_dias and int(self.duracion_dias) > 0 and base_start:
            self.fecha_fin_tratamiento = base_start + timedelta(days=int(self.duracion_dias))

        if self.fecha_fin_tratamiento and timezone.localdate() >= self.fecha_fin_tratamiento:
            self.estado = 'FINALIZADO'

        self.recalcular_retiro(save=False)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Tratamiento {self.animal.arete} - {self.fecha}"


class TreatmentDose(models.Model):
    tratamiento = models.ForeignKey(Treatment, on_delete=models.CASCADE, related_name="dosis_aplicadas")
    medicamento = models.ForeignKey(VeterinaryProduct, on_delete=models.RESTRICT, null=True, blank=True)
    medicamento_nombre = models.CharField(max_length=150, blank=True)
    dosis_aplicada = models.CharField(max_length=100)
    fecha_aplicacion = models.DateField()
    notas = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['fecha_aplicacion', 'id']

    def save(self, *args, **kwargs):
        if self.medicamento and not self.medicamento_nombre:
            self.medicamento_nombre = self.medicamento.nombre
        super().save(*args, **kwargs)
        if self.tratamiento_id:
            self.tratamiento.recalcular_retiro(save=True)

    def __str__(self):
        nombre = self.medicamento_nombre or (self.medicamento.nombre if self.medicamento else 'Dosis')
        return f"Dosis {nombre} ({self.fecha_aplicacion})"
