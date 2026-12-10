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

    # Calculado automáticamente a partir de la última dosis aplicada (fecha + días retiro)
    fecha_apta_faeno = models.DateField(null=True, blank=True)
    duracion_dias = models.PositiveIntegerField(null=True, blank=True, verbose_name="Duración del tratamiento (días)")
    fecha_fin_tratamiento = models.DateField(null=True, blank=True, verbose_name="Fin del tratamiento")
    en_cuarentena = models.BooleanField(default=False, verbose_name="En Cuarentena")
    fecha_fin_cuarentena = models.DateField(null=True, blank=True, verbose_name="Fin de Cuarentena")
    observaciones = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def get_effective_retiro_days(self):
        if self.dias_retiro is not None:
            return int(self.dias_retiro)
        if self.producto and self.producto.dias_retiro is not None:
            return int(self.producto.dias_retiro)
        return 0

    def recalculate_withdrawal(self):
        """Recalcula fecha_apta_faeno a partir de la ÚLTIMA dosis aplicada."""
        from datetime import timedelta
        latest_dose = self.dosis_aplicadas.select_related('medicamento').order_by('-fecha_aplicacion', '-id').first()
        base_date = latest_dose.fecha_aplicacion if latest_dose else (self.fecha_inicio or self.fecha)
        if latest_dose and latest_dose.medicamento and latest_dose.medicamento.dias_retiro is not None:
            retiro = max(int(latest_dose.medicamento.dias_retiro), self.get_effective_retiro_days())
        else:
            retiro = self.get_effective_retiro_days()

        new_fecha = base_date + timedelta(days=retiro) if retiro > 0 else base_date
        self.fecha_apta_faeno = new_fecha
        Treatment.objects.filter(pk=self.pk).update(fecha_apta_faeno=new_fecha)
        return new_fecha

    def save(self, *args, **kwargs):
        from datetime import timedelta
        is_new = self.pk is None
        if not self.fecha_inicio and self.fecha:
            self.fecha_inicio = self.fecha
        elif not self.fecha and self.fecha_inicio:
            self.fecha = self.fecha_inicio

        if not self.enfermedad_o_motivo and self.diagnostico:
            self.enfermedad_o_motivo = self.diagnostico
        elif not self.diagnostico and self.enfermedad_o_motivo:
            self.diagnostico = self.enfermedad_o_motivo

        if self.dias_retiro is None and self.producto:
            self.dias_retiro = self.producto.dias_retiro

        retiro = self.get_effective_retiro_days()
        if retiro > 0:
            self.fecha_apta_faeno = self.fecha + timedelta(days=retiro)
        else:
            self.fecha_apta_faeno = self.fecha

        if self.duracion_dias and int(self.duracion_dias) > 0:
            self.fecha_fin_tratamiento = self.fecha + timedelta(days=int(self.duracion_dias))
        else:
            self.fecha_fin_tratamiento = None

        super().save(*args, **kwargs)

        if is_new and self.dosis:
            TreatmentDose.objects.create(
                tratamiento=self,
                medicamento=self.producto,
                medicamento_nombre=self.producto.nombre if self.producto else '',
                dosis_aplicada=self.dosis,
                fecha_aplicacion=self.fecha,
                notas=self.observaciones or 'Dosis inicial del tratamiento',
            )
        elif not is_new and self.dosis_aplicadas.exists():
            self.recalculate_withdrawal()

    def __str__(self):
        return f"Tratamiento {self.animal.arete} - {self.enfermedad_o_motivo or self.diagnostico}"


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
        if not self.medicamento_nombre and self.medicamento:
            self.medicamento_nombre = self.medicamento.nombre
        super().save(*args, **kwargs)
        self.tratamiento.recalculate_withdrawal()

    def __str__(self):
        return f"Dosis {self.dosis_aplicada} ({self.fecha_aplicacion}) - {self.tratamiento_id}"
