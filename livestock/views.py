from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import action
from django.db import models
from django.utils import timezone
from django.utils.crypto import get_random_string
import re
from users.permissions import IsProductionStaff, IsOfferOwnerOrAdmin, is_ganadero_user
from users.models import User, Role
from .models import Animal, CattleOffer
from .serializers import AnimalSerializer, CattleOfferSerializer
from feeding.models import FeedingRecord

class CattleOfferPublicCreateView(APIView):
    """
    Endpoint público para la Bolsa Ganadera en la Landing Page.
    Permite a ganaderos y visitantes publicar ofertas sin autenticación JWT.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = CattleOfferSerializer(data=request.data)
        if serializer.is_valid():
            offer = serializer.save()
            return Response({
                'success': True,
                'message': '¡Oferta recibida exitosamente! Nos contactaremos a la brevedad.',
                'data': CattleOfferSerializer(offer).data
            }, status=status.HTTP_201_CREATED)
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class CattleOfferViewSet(viewsets.ModelViewSet):
    """
    Módulo de Ofertas de Ganado (Bolsa Ganadera):
    - Administradores: gestión completa, cambio de estado y aprobación para crear usuarios.
    - Comercializadores: pueden ver el marketplace, publicar sus propias ofertas, y editar/borrar solo las suyas.
    """
    queryset = CattleOffer.objects.all().order_by('-fecha_creacion')
    serializer_class = CattleOfferSerializer
    permission_classes = [IsAuthenticated, IsOfferOwnerOrAdmin]

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        role_name = getattr(getattr(user, 'role', None), 'name', '') or ''
        role_upper = str(role_name).strip().upper()

        # Filtro opcional: solo mis ofertas
        mis_ofertas = self.request.query_params.get('mis_ofertas')
        if mis_ofertas == 'true':
            return queryset.filter(usuario_creado=user)

        search = self.request.query_params.get('search')
        departamento = self.request.query_params.get('departamento')
        estado = self.request.query_params.get('estado')

        if search:
            queryset = queryset.filter(
                models.Q(nombre__icontains=search) | 
                models.Q(telefono__icontains=search) |
                models.Q(departamento__icontains=search)
            )
        if departamento:
            queryset = queryset.filter(departamento__iexact=departamento)
        if estado:
            queryset = queryset.filter(estado=estado.upper())

        return queryset

    def perform_create(self, serializer):
        # Si el usuario autenticado crea una oferta, vincularla automáticamente
        serializer.save(usuario_creado=self.request.user)

    @action(detail=False, methods=['get'])
    def mis_ofertas(self, request):
        """Devuelve únicamente las ofertas creadas por el usuario autenticado"""
        ofertas = self.queryset.filter(usuario_creado=request.user)
        serializer = self.get_serializer(ofertas, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def marketplace(self, request):
        """
        Devuelve las ofertas disponibles en el marketplace para comerciales.
        Excluye las ofertas propias del usuario para no saturar.
        """
        ofertas = self.queryset.exclude(usuario_creado=request.user)
        departamento = request.query_params.get('departamento')
        search = request.query_params.get('search')
        if departamento:
            ofertas = ofertas.filter(departamento__iexact=departamento)
        if search:
            ofertas = ofertas.filter(
                models.Q(nombre__icontains=search) |
                models.Q(departamento__icontains=search)
            )
        serializer = self.get_serializer(ofertas, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['patch', 'post'])
    def change_status(self, request, pk=None):
        offer = self.get_object()
        new_status = request.data.get('estado') or request.data.get('status')
        if not new_status:
            return Response({'error': 'Debes enviar el campo estado'}, status=status.HTTP_400_BAD_REQUEST)

        valid_states = ['PENDIENTE', 'CONTACTADO', 'COMPRADO', 'DESCARTADO', 'USUARIO_CREADO']
        clean_status = str(new_status).strip().upper()
        if clean_status not in valid_states:
            return Response({'error': f'Estado inválido. Opciones válidas: {valid_states}'}, status=status.HTTP_400_BAD_REQUEST)

        offer.estado = clean_status
        offer.save(update_fields=['estado'])
        return Response({
            'success': True,
            'message': f'Estado actualizado a {clean_status}',
            'data': CattleOfferSerializer(offer).data
        })

    @action(detail=True, methods=['post'])
    def create_user_from_offer(self, request, pk=None):
        """
        Acción de aprobación e invitación:
        1. Extrae nombre y teléfono de la oferta.
        2. Verifica si el User ya existe (por username/teléfono). Si existe, devuelve 400.
        3. Si no existe, crea User con username=teléfono, first_name=nombre, password generada.
        4. Asigna rol COMERCIALIZADOR.
        5. Guarda el usuario en usuario_creado y actualiza estado a USUARIO_CREADO.
        6. Devuelve { username, password, message }.
        """
        offer = self.get_object()

        # Si ya tiene usuario vinculado
        if offer.usuario_creado:
            return Response({
                'error': f'Esta oferta ya generó el usuario {offer.usuario_creado.username}.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Normalizar teléfono para username (solo dígitos para evitar inconsistencias)
        clean_phone = re.sub(r'\D', '', offer.telefono or '')
        if not clean_phone:
            clean_phone = (offer.telefono or '').strip()

        if not clean_phone:
            return Response({'error': 'La oferta no tiene un número de teléfono válido.'}, status=status.HTTP_400_BAD_REQUEST)

        # Verificar si el usuario ya existe
        if User.objects.filter(username=clean_phone).exists():
            return Response({
                'error': f'El usuario con teléfono/username {clean_phone} ya existe en el sistema.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Obtener o crear rol Comercializador
        rol_comercializador = Role.objects.filter(name__iexact='Comercializador').first()
        if not rol_comercializador:
            rol_comercializador, _ = Role.objects.get_or_create(
                name='Comercializador',
                defaults={'description': 'Ganadero / Vendedor de ganado registrado por invitación desde la Bolsa Ganadera'}
            )

        # Generar contraseña aleatoria segura
        generated_password = get_random_string(10)

        # Crear nuevo usuario
        new_user = User(
            username=clean_phone,
            first_name=offer.nombre or 'Ganadero',
            role=rol_comercializador,
            is_active=True
        )
        new_user.set_password(generated_password)
        new_user.save()

        # Vincular a la oferta y actualizar estado
        offer.usuario_creado = new_user
        offer.estado = 'USUARIO_CREADO'
        offer.save(update_fields=['usuario_creado', 'estado'])

        return Response({
            'success': True,
            'message': 'Usuario creado y oferta aprobada con éxito.',
            'username': clean_phone,
            'password': generated_password,
            'nombre': offer.nombre,
            'telefono': offer.telefono,
            'departamento': offer.departamento,
            'oferta_id': offer.id,
            'data': CattleOfferSerializer(offer).data
        }, status=status.HTTP_201_CREATED)


class AnimalViewSet(viewsets.ModelViewSet):
    queryset = Animal.objects.all()
    serializer_class = AnimalSerializer
    permission_classes = [IsAuthenticated, IsProductionStaff]

    def get_queryset(self):
        queryset = super().get_queryset().select_related('lote').prefetch_related('pesajes', 'tratamientos')
        if is_ganadero_user(self.request.user):
            queryset = queryset.filter(
                models.Q(owner=self.request.user) | models.Q(lote__owner=self.request.user)
            )
        arete = self.request.query_params.get('arete')
        lote_id = self.request.query_params.get('lote') or self.request.query_params.get('lot')
        estado = self.request.query_params.get('estado')

        if arete:
            queryset = queryset.filter(arete__icontains=arete)
        if lote_id:
            queryset = queryset.filter(lote_id=lote_id)
        if estado:
            est = estado.strip().upper()
            today = timezone.localdate()
            if est == 'EN_RETIRO':
                queryset = queryset.filter(
                    estado__in=['ACTIVO', 'ALIVE'],
                    tratamientos__fecha_apta_faeno__gt=today,
                ).distinct()
            elif est == 'ENFERMO':
                queryset = queryset.filter(
                    estado__in=['ACTIVO', 'ALIVE'],
                ).filter(
                    models.Q(tratamientos__estado='EN_CURSO') | models.Q(tratamientos__en_cuarentena=True)
                ).distinct()
            elif est in ['ACTIVO', 'ALIVE']:
                queryset = queryset.filter(estado__in=['ACTIVO', 'ALIVE'])
            elif est in ['MUERTO', 'DEAD']:
                queryset = queryset.filter(estado__in=['MUERTO', 'DEAD'])
            elif est in ['VENDIDO', 'SOLD']:
                queryset = queryset.filter(estado__in=['VENDIDO', 'SOLD'])
            else:
                queryset = queryset.filter(estado=est)
            
        return queryset

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    from rest_framework.decorators import action

    @action(detail=True, methods=['patch', 'post'])
    def change_status(self, request, pk=None):
        animal = self.get_object()
        new_status = request.data.get('status') or request.data.get('estado')
        if not new_status:
            return Response({'error': 'Debes enviar status o estado'}, status=status.HTTP_400_BAD_REQUEST)

        status_upper = str(new_status).strip().upper()
        if status_upper in ['ALIVE', 'ACTIVO', 'VIVO']:
            normal_val = 'ACTIVO'
        elif status_upper in ['SOLD', 'VENDIDO']:
            normal_val = 'VENDIDO'
        elif status_upper in ['DEAD', 'MUERTO']:
            normal_val = 'MUERTO'
        else:
            normal_val = status_upper

        animal.estado = normal_val
        animal.save(update_fields=['estado', 'updated_at'])

        serializer = self.get_serializer(animal)
        return Response({
            'message': f'Estado de arete #{animal.arete} actualizado a {normal_val}',
            'status': animal.status,
            'estado': animal.estado,
            'animal': serializer.data
        })


class AnimalHistoryView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, arete):
        try:
            # Buscar por arete exacto (o por ID si es número)
            if arete.isdigit():
                animal = Animal.objects.select_related('lote').prefetch_related(
                    'pesajes',
                    'tratamientos__producto',
                    'costos_adicionales__categoria'
                ).filter(id=int(arete)).first()
            else:
                animal = None

            if not animal:
                animal = Animal.objects.select_related('lote').prefetch_related(
                    'pesajes',
                    'tratamientos__producto',
                    'costos_adicionales__categoria'
                ).get(arete=arete)
        except Animal.DoesNotExist:
            return Response(
                {'error': f'No se encontró ningún animal con arete o ID "{arete}"'},
                status=status.HTTP_404_NOT_FOUND
            )

        # 1. Datos Generales
        dias_en_finca = max(0, (timezone.now().date() - animal.fecha_entrada).days) if animal.fecha_entrada else 0
        pesajes_list = list(animal.pesajes.order_by('fecha', 'id'))
        ultimo_pesaje = pesajes_list[-1] if pesajes_list else None
        peso_actual = float(ultimo_pesaje.peso_actual) if ultimo_pesaje else float(animal.peso_entrada)
        ganancia_total = peso_actual - float(animal.peso_entrada)

        gmd_values = [float(p.gmd) for p in pesajes_list if p.gmd is not None]
        gmd_promedio = round(sum(gmd_values) / len(gmd_values), 3) if gmd_values else 0.0

        animal_data = {
            'id': animal.id,
            'arete': animal.arete,
            'raza': animal.raza,
            'edad_meses': animal.edad_meses,
            'peso_entrada': float(animal.peso_entrada),
            'peso_actual': round(peso_actual, 2),
            'ganancia_total': round(ganancia_total, 2),
            'gmd_promedio': gmd_promedio,
            'fecha_entrada': animal.fecha_entrada,
            'dias_en_finca': dias_en_finca,
            'origen': animal.origen,
            'precio_compra': float(animal.precio_compra),
            'moneda': animal.moneda,
            'estado': animal.estado,
            'lote': {
                'id': animal.lote.id,
                'codigo': animal.lote.codigo,
                'nombre': animal.lote.nombre,
            } if animal.lote else None,
        }

        # 2. Pesajes
        pesajes_data = [
            {
                'id': p.id,
                'fecha': p.fecha,
                'peso_anterior': float(p.peso_anterior) if p.peso_anterior else None,
                'peso_actual': float(p.peso_actual),
                'dias_periodo': p.dias_periodo,
                'ganancia_peso': float(p.ganancia_peso) if p.ganancia_peso else None,
                'gmd': round(float(p.gmd), 3) if p.gmd is not None else None,
                'meta_gmd': float(p.meta_gmd),
            } for p in pesajes_list
        ]

        # 3. Tratamientos sanitarios
        tratamientos_list = list(animal.tratamientos.select_related('producto').prefetch_related('dosis_aplicadas', 'dosis_aplicadas__medicamento').order_by('-fecha', '-id'))
        tratamientos_data = [
            {
                'id': t.id,
                'fecha': t.fecha,
                'fecha_inicio': t.fecha_inicio or t.fecha,
                'fecha_fin_tratamiento': t.fecha_fin_tratamiento,
                'diagnostico': t.diagnostico,
                'enfermedad_o_motivo': t.enfermedad_o_motivo or t.diagnostico,
                'estado': 'FINALIZADO' if (t.estado == 'FINALIZADO' or (t.fecha_fin_tratamiento and timezone.now().date() >= t.fecha_fin_tratamiento)) else 'EN_CURSO',
                'sintomatologia': t.sintomatologia,
                'producto_id': t.producto_id,
                'producto_nombre': t.producto.nombre if t.producto else 'N/A',
                'principio_activo': t.producto.principio_activo if t.producto else '',
                'dias_retiro': t.get_effective_retiro_days(),
                'fecha_apta_faeno': t.fecha_apta_faeno,
                'en_retiro': bool(t.fecha_apta_faeno and t.fecha_apta_faeno > timezone.now().date()),
                'dosis': t.dosis,
                'via_administracion': t.via_administracion,
                'costo_tratamiento': float(t.costo_tratamiento),
                'observaciones': t.observaciones,
                'dosis_aplicadas': [
                    {
                        'id': d.id,
                        'medicamento_id': d.medicamento_id,
                        'medicamento': d.medicamento_nombre or (d.medicamento.nombre if d.medicamento else 'N/A'),
                        'dosis_aplicada': d.dosis_aplicada,
                        'fecha_aplicacion': str(d.fecha_aplicacion),
                        'notas': d.notas,
                    }
                    for d in t.dosis_aplicadas.all().order_by('fecha_aplicacion', 'id')
                ],
            } for t in tratamientos_list
        ]

        # 4. Costos
        costos_directos = [
            {
                'id': c.id,
                'fecha': c.fecha,
                'categoria': c.categoria.nombre if c.categoria else 'General',
                'monto': float(c.monto),
                'descripcion': c.descripcion,
            } for c in animal.costos_adicionales.select_related('categoria').order_by('-fecha')
        ]

        costo_sanitario_total = sum(t['costo_tratamiento'] for t in tratamientos_data)
        costos_directos_total = sum(c['monto'] for c in costos_directos)
        costo_acumulado = float(animal.precio_compra) + costo_sanitario_total + costos_directos_total

        # 5. Alimentación (del lote al que pertenece)
        alimentacion_data = []
        if animal.lote:
            records = FeedingRecord.objects.filter(lote=animal.lote).select_related('dieta').order_by('-fecha')[:20]
            alimentacion_data = [
                {
                    'id': r.id,
                    'fecha': r.fecha,
                    'dieta': r.dieta.nombre,
                    'costo_por_kg': float(r.dieta.costo_por_kg),
                    'consumo_por_animal': float(r.consumo_por_animal) if r.consumo_por_animal else 0.0,
                    'costo_dia_estimado': round(float(r.consumo_por_animal or 0) * float(r.dieta.costo_por_kg), 2),
                } for r in records
            ]

        return Response({
            'animal': animal_data,
            'pesajes': pesajes_data,
            'tratamientos': tratamientos_data,
            'costos': {
                'precio_compra': float(animal.precio_compra),
                'costo_sanitario_total': round(costo_sanitario_total, 2),
                'costos_directos_total': round(costos_directos_total, 2),
                'costo_total_acumulado': round(costo_acumulado, 2),
                'detalle_directos': costos_directos,
            },
            'alimentacion': alimentacion_data,
        })


class PublicAnimalVerifyView(APIView):
    """
    Endpoint público GET /api/public/animals/<arete>/verify/ (AllowAny).
    Permite verificar el expediente zootécnico y sanitario al escanear el código QR
    desde cualquier teléfono móvil sin requerir inicio de sesión.
    """
    permission_classes = [AllowAny]

    def get(self, request, arete):
        animal = (
            Animal.objects.filter(arete__iexact=arete)
            .select_related('lote', 'lote__farm')
            .first()
        )
        if not animal:
            return Response(
                {'error': f"No existe ningún bovino verificado con el arete '{arete}'."},
                status=status.HTTP_404_NOT_FOUND,
            )

        today = timezone.localdate()
        pesajes_qs = list(animal.pesajes.order_by('-fecha', '-id')[:10])
        ultimo_pesaje = pesajes_qs[0] if pesajes_qs else None
        peso_actual = float(ultimo_pesaje.peso_actual) if ultimo_pesaje else float(animal.peso_entrada)
        ganancia_total = round(peso_actual - float(animal.peso_entrada), 2)
        gmd_actual = round(float(ultimo_pesaje.gmd), 3) if ultimo_pesaje and ultimo_pesaje.gmd is not None else 0.0

        tratamientos_qs = list(animal.tratamientos.select_related('producto').order_by('-fecha', '-id')[:10])
        retiros_activos = [
            t.fecha_apta_faeno for t in tratamientos_qs
            if t.fecha_apta_faeno and t.fecha_apta_faeno > today
        ]
        cuarentenas_activas = [
            t.fecha_fin_cuarentena for t in tratamientos_qs
            if t.en_cuarentena and (t.fecha_fin_cuarentena is None or t.fecha_fin_cuarentena >= today)
        ]

        return Response({
            'verified': True,
            'animal': {
                'arete': animal.arete,
                'raza': animal.raza,
                'edad_meses': animal.edad_meses,
                'estado': animal.estado,
                'fecha_entrada': str(animal.fecha_entrada),
                'peso_entrada': float(animal.peso_entrada),
                'peso_actual': peso_actual,
                'ganancia_total': ganancia_total,
                'gmd_actual': gmd_actual,
                'foto_url': animal.foto_url,
                'lote': {
                    'codigo': animal.lote.codigo,
                    'nombre': animal.lote.nombre,
                } if animal.lote else None,
                'finca': {
                    'nombre': animal.lote.farm.nombre,
                    'ubicacion': animal.lote.farm.ubicacion,
                } if animal.lote and animal.lote.farm else None,
            },
            'sanidad': {
                'apto_faeno': len(retiros_activos) == 0,
                'fecha_apta_faeno': str(max(retiros_activos)) if retiros_activos else None,
                'en_cuarentena': len(cuarentenas_activas) > 0,
                'fecha_fin_cuarentena': str(max([d for d in cuarentenas_activas if d])) if any(cuarentenas_activas) else None,
            },
            'pesajes': [
                {
                    'fecha': str(p.fecha),
                    'peso_actual': float(p.peso_actual),
                    'ganancia_peso': float(p.ganancia_peso) if p.ganancia_peso is not None else None,
                    'gmd': round(float(p.gmd), 3) if p.gmd is not None else None,
                } for p in pesajes_qs
            ],
            'tratamientos': [
                {
                    'fecha': str(t.fecha),
                    'diagnostico': t.diagnostico,
                    'producto_nombre': t.producto.nombre if t.producto else 'N/A',
                    'fecha_apta_faeno': str(t.fecha_apta_faeno) if t.fecha_apta_faeno else None,
                    'en_retiro': bool(t.fecha_apta_faeno and t.fecha_apta_faeno > today),
                    'tratamiento_estado': (
                        'FINALIZADO' if t.fecha_fin_tratamiento and today >= t.fecha_fin_tratamiento
                        else ('EN_CURSO' if t.fecha_fin_tratamiento else 'REGISTRADO')
                    ),
                } for t in tratamientos_qs
            ],
        })
