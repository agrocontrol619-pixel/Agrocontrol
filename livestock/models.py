from django.db import models
from lots.models import Lot

class Animal(models.Model):
    STATUS_CHOICES = [
        ('ALIVE', 'Vivo / Activo'),
        ('SOLD', 'Vendido'),
        ('DEAD', 'Muerto'),
        ('ACTIVO', 'Activo'),
        ('VENDIDO', 'Vendido'),
        ('MUERTO', 'Muerto'),
    ]

    arete = models.CharField(max_length=50, unique=True, verbose_name="ID / Arete")
    raza = models.CharField(max_length=50, verbose_name="Raza / Cruce")
    sexo = models.CharField(max_length=20, blank=True, default='Macho', verbose_name="Sexo")
    edad_meses = models.PositiveIntegerField(verbose_name="Edad aproximada (meses)")
    peso_entrada = models.DecimalField(max_digits=7, decimal_places=2, verbose_name="Peso de entrada (kg)")
    fecha_entrada = models.DateField()
    origen = models.CharField(max_length=100, blank=True, verbose_name="Origen / Proveedor")
    precio_compra = models.DecimalField(max_digits=10, decimal_places=2)
    moneda = models.CharField(max_length=10, default="Bs")
    estado = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVO')
    foto_url = models.URLField(max_length=500, blank=True, null=True, verbose_name="Foto del animal (URL)")
    
    lote = models.ForeignKey(Lot, on_delete=models.SET_NULL, null=True, blank=True, related_name="animales")
    owner = models.ForeignKey('users.User', on_delete=models.CASCADE, null=True, blank=True, related_name="animales")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def status(self):
        """Compatibilidad con alias status"""
        if self.estado in ['ACTIVO', 'ALIVE']:
            return 'ALIVE'
        elif self.estado in ['VENDIDO', 'SOLD']:
            return 'SOLD'
        elif self.estado in ['MUERTO', 'DEAD']:
            return 'DEAD'
        return self.estado

    @status.setter
    def status(self, val):
        self.estado = val

    def __str__(self):
        return f"{self.arete} - {self.raza}"


class CattleOffer(models.Model):
    ESTADO_CHOICES = [
        ('PENDIENTE', 'Pendiente de Revisión'),
        ('CONTACTADO', 'Ganadero Contactado'),
        ('COMPRADO', 'Ganado Comprado'),
        ('DESCARTADO', 'Oferta Descartada'),
        ('USUARIO_CREADO', 'Usuario Creado / Aprobado'),
    ]

    nombre = models.CharField(max_length=120, verbose_name="Nombre completo del vendedor")
    telefono = models.CharField(max_length=50, verbose_name="Teléfono / WhatsApp")
    departamento = models.CharField(max_length=50, verbose_name="Departamento / Ubicación")
    cantidad_cabezas = models.PositiveIntegerField(verbose_name="Cantidad de cabezas")
    edad_meses = models.PositiveIntegerField(default=18, verbose_name="Edad aproximada (meses)")
    peso_promedio = models.DecimalField(max_digits=7, decimal_places=2, verbose_name="Peso promedio aproximado (kg)")
    foto = models.ImageField(upload_to='cattle_offers/', null=True, blank=True, verbose_name="Foto del lote / ganado")
    fecha_creacion = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de publicación")
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='PENDIENTE', verbose_name="Estado de gestión")
    usuario_creado = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='ofertas_creadas',
        verbose_name="Usuario generado por invitación"
    )

    class Meta:
        ordering = ['-fecha_creacion']
        verbose_name = "Oferta de Ganado (Bolsa)"
        verbose_name_plural = "Ofertas de Ganado (Bolsa Ganadera)"

    def __str__(self):
        return f"Oferta: {self.cantidad_cabezas} cabezas ({self.departamento}) - {self.nombre}"

