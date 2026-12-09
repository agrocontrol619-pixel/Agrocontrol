import random
from datetime import timedelta
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.utils import timezone
from django.db import transaction

from users.models import User, Role
from lots.models import Lot, Farm
from livestock.models import Animal, CattleOffer
from weighing.models import Weighing
from feeding.models import Diet, FeedingRecord
from veterinary.models import VeterinaryProduct, Treatment
from costs.models import CostCategory, CostRecord


CATTLE_PHOTO_URLS = [
    "https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=600&q=80",
]


class Command(BaseCommand):
    help = "Puebla la base de datos de AgroControl con datos realistas de producción y comercialización."

    def add_arguments(self, parser):
        parser.add_argument(
            '--reset',
            action='store_true',
            help='Limpia registros de producción previos antes de sembrar',
        )

    @transaction.atomic
    def handle(self, *args, **options):
        today = timezone.now().date()
        self.stdout.write(self.style.NOTICE("Iniciando poblado de datos de AgroControl..."))

        if options.get('reset'):
            Weighing.objects.all().delete()
            Treatment.objects.all().delete()
            FeedingRecord.objects.all().delete()
            CostRecord.objects.all().delete()
            Animal.objects.all().delete()
            Lot.objects.all().delete()
            self.stdout.write(self.style.WARNING("Datos operativos anteriores eliminados (--reset)."))

        # ── 1. ROLES Y USUARIOS DE PRUEBA ────────────────────────────────────
        rol_admin, _ = Role.objects.get_or_create(
            name='Administrador',
            defaults={'description': 'Acceso completo a producción, finanzas y bolsa ganadera'}
        )
        rol_vet, _ = Role.objects.get_or_create(
            name='Veterinario',
            defaults={'description': 'Gestión sanitaria, pesajes y control nutricional'}
        )
        rol_comercial, _ = Role.objects.get_or_create(
            name='Comercializador',
            defaults={'description': 'Gestión de ofertas propias y Marketplace ganadero'}
        )
        rol_ganadero, _ = Role.objects.get_or_create(
            name='Ganadero',
            defaults={'description': 'Productor / Cliente con acceso aislado a su propia finca'}
        )

        users_spec = [
            ('admin', 'admin123', 'Administrador', 'General', rol_admin, True, True),
            ('vet123', 'vet123', 'Dra. Sofía', 'Morales', rol_vet, False, False),
            ('veterinario', 'vet123', 'Dr. Carlos', 'Méndez', rol_vet, False, False),
            ('comercial123', 'comercial123', 'Juan', 'Justiniano', rol_comercial, False, False),
            ('comercializador', 'comercial123', 'María', 'Vaca', rol_comercial, False, False),
            ('ganadero', 'ganadero123', 'Roberto', 'Saucedo', rol_ganadero, False, False),
        ]

        created_users = {}
        for uname, pwd, fname, lname, role_obj, is_staff, is_super in users_spec:
            avatar = (
                f"https://ui-avatars.com/api/?name={fname}+{lname}"
                f"&background=059669&color=ffffff&bold=true&size=128"
            )
            user, created = User.objects.get_or_create(
                username=uname,
                defaults={
                    'first_name': fname,
                    'last_name': lname,
                    'email': f"{uname}@agrocontrol.bo",
                    'role': role_obj,
                    'avatar_url': avatar,
                    'is_staff': is_staff,
                    'is_superuser': is_super,
                    'is_active': True,
                }
            )
            if not created:
                user.role = role_obj
                user.first_name = fname
                user.last_name = lname
                user.avatar_url = avatar
                user.is_active = True
            user.set_password(pwd)
            user.save()
            created_users[uname] = user

        self.stdout.write(self.style.SUCCESS("✓ Usuarios y roles configurados (admin, vet123, comercial123)."))

        # ── 2. LOTES DE PRUEBA ───────────────────────────────────────────────
        lots_spec = [
            {
                'codigo': 'LOTE-01',
                'nombre': 'Lote 01 - Nelore Engorde',
                'corral': 'Corral A1',
                'raza': 'Nelore',
                'prefix': 'N',
                'dias_inicio': 90,
            },
            {
                'codigo': 'LOTE-02',
                'nombre': 'Lote 02 - Angus Cruza',
                'corral': 'Corral B2',
                'raza': 'Angus Cruza',
                'prefix': 'A',
                'dias_inicio': 75,
            },
            {
                'codigo': 'LOTE-03',
                'nombre': 'Lote 03 - Brahman',
                'corral': 'Corral C3',
                'raza': 'Brahman',
                'prefix': 'B',
                'dias_inicio': 80,
            },
        ]

        lots_map = {}
        for spec in lots_spec:
            fecha_inicio = today - timedelta(days=spec['dias_inicio'])
            lot, _ = Lot.objects.get_or_create(
                codigo=spec['codigo'],
                defaults={
                    'nombre': spec['nombre'],
                    'corral': spec['corral'],
                    'fecha_inicio': fecha_inicio,
                    'fecha_estimada_fin': today + timedelta(days=30),
                    'estado': 'ACTIVO',
                    'observaciones': f"Lote de engorde intensivo - {spec['raza']}",
                }
            )
            lots_map[spec['codigo']] = (lot, spec)

        self.stdout.write(self.style.SUCCESS("✓ 3 Lotes de prueba listos."))

        # ── 3. 45 ANIMALES (15 POR LOTE) + 4. HISTORIAL DE 3-5 PESAJES ─────────
        origenes = ["Estancia San José (Beni)", "Feria Montero (Santa Cruz)", "Hacienda El Palmar (Tarija)"]
        all_animals = []
        weighings_created = 0

        for idx_lot, (codigo, (lot, spec)) in enumerate(lots_map.items()):
            for i in range(1, 16):
                arete = f"{spec['prefix']}-{i:03d}"
                peso_ini = round(random.uniform(250.0, 320.0), 1)
                fecha_ent = today - timedelta(days=spec['dias_inicio'])
                foto = CATTLE_PHOTO_URLS[(idx_lot * 15 + i) % len(CATTLE_PHOTO_URLS)]

                animal, created = Animal.objects.get_or_create(
                    arete=arete,
                    defaults={
                        'raza': spec['raza'],
                        'edad_meses': random.randint(16, 24),
                        'peso_entrada': Decimal(str(peso_ini)),
                        'fecha_entrada': fecha_ent,
                        'origen': random.choice(origenes),
                        'precio_compra': Decimal(str(round(peso_ini * random.uniform(15.5, 17.5), 2))),
                        'moneda': 'Bs',
                        'estado': 'ACTIVO',
                        'foto_url': foto,
                        'lote': lot,
                    }
                )
                if not animal.foto_url:
                    animal.foto_url = foto
                    animal.save(update_fields=['foto_url'])

                all_animals.append(animal)

                # Crear historial de 3 a 5 pesajes separados por 15 días si aún no tiene pesajes
                if animal.pesajes.count() == 0:
                    num_weighings = random.randint(3, 5)
                    prev_weight = peso_ini
                    for w_idx in range(1, num_weighings + 1):
                        w_date = fecha_ent + timedelta(days=15 * w_idx)
                        if w_date > today:
                            w_date = today - timedelta(days=max(1, (num_weighings - w_idx) * 2))
                        gmd_target = random.uniform(0.85, 1.48)
                        new_weight = round(prev_weight + (gmd_target * 15), 2)
                        Weighing.objects.create(
                            animal=animal,
                            fecha=w_date,
                            peso_actual=Decimal(str(new_weight)),
                            meta_gmd=Decimal('1.100'),
                        )
                        prev_weight = new_weight
                        weighings_created += 1

        self.stdout.write(self.style.SUCCESS(f"✓ 45 Animales procesados y {weighings_created} pesajes históricos creados."))

        # ── 5. 10 REGISTROS DE ALIMENTACIÓN ──────────────────────────────────
        diets_spec = [
            ('Dieta Engorde Intensivo TMR', 2.15, 'Maíz molido 60%, Soya 18%, Silo de sorgo 20%, Núcleo mineral 2%'),
            ('Dieta Adaptación Corral', 1.75, 'Silo de maíz 45%, Heno picado 25%, Balanceado inicial 30%'),
            ('Dieta Terminación Alta Energía', 2.40, 'Grano entero 70%, Burlanda 15%, Núcleo proteico 15%'),
        ]
        diets = []
        for d_name, d_cost, d_desc in diets_spec:
            diet, _ = Diet.objects.get_or_create(
                nombre=d_name,
                defaults={'costo_por_kg': Decimal(str(d_cost)), 'descripcion': d_desc}
            )
            diets.append(diet)

        lots_list = [v[0] for v in lots_map.values()]
        tipos_alimento = ['BALANCEADO', 'SILO', 'MELAZA', 'HENO']

        if FeedingRecord.objects.count() < 10:
            needed = 10 - FeedingRecord.objects.count()
            for idx in range(needed):
                lot = lots_list[idx % len(lots_list)]
                diet = diets[idx % len(diets)]
                ofrecido = round(random.uniform(165.0, 210.0), 1)
                rechazo = round(random.uniform(3.0, 11.0), 1)
                FeedingRecord.objects.create(
                    fecha=today - timedelta(days=idx),
                    lote=lot,
                    dieta=diet,
                    tipo_alimento=tipos_alimento[idx % len(tipos_alimento)],
                    ofrecido_total=Decimal(str(ofrecido)),
                    rechazo_total=Decimal(str(rechazo)),
                    animales_alimentados=15,
                    costo_por_kg=diet.costo_por_kg,
                )

        self.stdout.write(self.style.SUCCESS("✓ 10 Registros de Alimentación generados."))

        # ── 6. 5 REGISTROS DE SANIDAD + INVENTARIO MÉDICO ────────────────────
        vet_products_spec = [
            ('Ivermectina 3.15% L.A.', 'Ivermectina', 35, 85.00, 180, 40, 250, 'ml', '1 ml / 50 kg', 240),
            ('Vacuna Fiebre Aftosa', 'Virus inactivado', 0, 18.00, 18, 30, 200, 'dosis', '2 ml / animal', 150),
            ('Oxitetraciclina 200 L.A.', 'Oxitetraciclina', 28, 65.00, 95, 25, 150, 'ml', '10 ml / 100 kg', 300),
            ('Complejo Vitamínico ADE + B12', 'Vitaminas A, D3, E, B12', 0, 42.00, 12, 20, 120, 'ml', '5 ml / animal', 180),
        ]
        vet_products = []
        for p_name, p_act, p_ret, p_cost, s_act, s_min, s_max, unit, dosis_anim, exp_days in vet_products_spec:
            prod, created = VeterinaryProduct.objects.get_or_create(
                nombre=p_name,
                defaults={
                    'principio_activo': p_act,
                    'dias_retiro': p_ret,
                    'costo_unitario': Decimal(str(p_cost)),
                    'stock_actual': Decimal(str(s_act)),
                    'stock_minimo': Decimal(str(s_min)),
                    'stock_maximo': Decimal(str(s_max)),
                    'unidad': unit,
                    'dosis_por_animal': dosis_anim,
                    'fecha_vencimiento': today + timedelta(days=exp_days),
                }
            )
            if not created:
                prod.stock_actual = Decimal(str(s_act))
                prod.stock_minimo = Decimal(str(s_min))
                prod.stock_maximo = Decimal(str(s_max))
                prod.unidad = unit
                prod.dosis_por_animal = dosis_anim
                prod.fecha_vencimiento = today + timedelta(days=exp_days)
                prod.save()
            vet_products.append(prod)

        treatments_spec = [
            ('Control parasitario trimestral', 'Desparasitación preventiva', vet_products[0], '1 ml / 50 kg', 'Subcutánea', 3),
            ('Fiebre y decaimiento leve', 'Infección respiratoria inicial', vet_products[2], '10 ml', 'Intramuscular', 5),
            ('Campaña oficial SENASAG', 'Inmunización Aftosa', vet_products[1], '2 ml', 'Subcutánea', 12),
            ('Bajo rendimiento en pesaje', 'Suplementación vitamínica', vet_products[3], '5 ml', 'Intramuscular', 8),
            ('Control ectoparásitos', 'Garrapatas / Mosca de los cuernos', vet_products[0], '1 ml / 50 kg', 'Subcutánea', 2),
        ]

        if Treatment.objects.count() < 5 and all_animals:
            needed = 5 - Treatment.objects.count()
            for idx in range(needed):
                sint, diag, prod, dosis, via, days_ago = treatments_spec[idx]
                animal = all_animals[(idx * 7) % len(all_animals)]
                Treatment.objects.create(
                    fecha=today - timedelta(days=days_ago),
                    animal=animal,
                    sintomatologia=sint,
                    diagnostico=diag,
                    producto=prod,
                    dosis=dosis,
                    via_administracion=via,
                    costo_tratamiento=prod.costo_unitario,
                    observaciones="Aplicado por equipo veterinario en manga.",
                )

        self.stdout.write(self.style.SUCCESS("✓ 5 Registros de Sanidad (vacunas y tratamientos) generados."))

        # ── 7. 15 REGISTROS DE COSTOS ────────────────────────────────────────
        categories_names = [
            'Alimentación y Suplementos',
            'Sanidad y Medicinas',
            'Mantenimiento de Corrales',
            'Mano de Obra',
            'Fletes y Transporte',
        ]
        categories = []
        for cname in categories_names:
            cat, _ = CostCategory.objects.get_or_create(nombre=cname)
            categories.append(cat)

        cost_descriptions = [
            "Compra de maíz molido y núcleo mineral",
            "Reposición de fármacos y jeringas",
            "Reparación de bebederos y comederos",
            "Jornales de personal de corral",
            "Transporte de tropa desde feria ganadera",
            "Silo de sorgo bolsa 20 toneladas",
            "Vacunas y antiparasitarios de lote",
            "Limpieza y desinfección de manga",
        ]

        if CostRecord.objects.count() < 15:
            needed = 15 - CostRecord.objects.count()
            for idx in range(needed):
                cat = categories[idx % len(categories)]
                lot = lots_list[idx % len(lots_list)]
                CostRecord.objects.create(
                    fecha=today - timedelta(days=idx * 3),
                    categoria=cat,
                    monto=Decimal(str(round(random.uniform(450.0, 4800.0), 2))),
                    descripcion=cost_descriptions[idx % len(cost_descriptions)],
                    lote=lot,
                )

        self.stdout.write(self.style.SUCCESS("✓ 15 Registros de Costos generados."))

        # ── 8. 4 OFERTAS DE GANADO (DESDE COMERCIAL123) + 2 DE MARKETPLACE ────
        comercial_user = created_users['comercial123']
        other_user = created_users['comercializador']

        my_offers_spec = [
            ('Juan Justiniano', '+591 71024580', 'Santa Cruz', 65, 20, 385.0, 'PENDIENTE'),
            ('Juan Justiniano', '+591 71024580', 'Beni', 110, 18, 340.5, 'CONTACTADO'),
            ('Juan Justiniano', '+591 71024580', 'Santa Cruz', 45, 22, 415.0, 'PENDIENTE'),
            ('Juan Justiniano', '+591 71024580', 'Cochabamba', 38, 16, 310.0, 'COMPRADO'),
        ]

        existing_my_offers = CattleOffer.objects.filter(usuario_creado=comercial_user).count()
        if existing_my_offers < 4:
            for nombre, tel, dep, cab, edad, peso, est in my_offers_spec[existing_my_offers:]:
                CattleOffer.objects.create(
                    nombre=nombre,
                    telefono=tel,
                    departamento=dep,
                    cantidad_cabezas=cab,
                    edad_meses=edad,
                    peso_promedio=Decimal(str(peso)),
                    estado=est,
                    usuario_creado=comercial_user,
                )

        # Ofertas adicionales de otro vendedor para poblar el Marketplace
        if CattleOffer.objects.filter(usuario_creado=other_user).count() < 2:
            CattleOffer.objects.create(
                nombre='Estancia San Lorenzo',
                telefono='+591 76543210',
                departamento='Tarija',
                cantidad_cabezas=80,
                edad_meses=19,
                peso_promedio=Decimal('365.0'),
                estado='PENDIENTE',
                usuario_creado=other_user,
            )
            CattleOffer.objects.create(
                nombre='Hacienda Las Palmas',
                telefono='+591 72298811',
                departamento='Santa Cruz',
                cantidad_cabezas=140,
                edad_meses=21,
                peso_promedio=Decimal('398.5'),
                estado='PENDIENTE',
                usuario_creado=other_user,
            )

        self.stdout.write(self.style.SUCCESS("✓ 4 Ofertas de Ganado para comercial123 + Marketplace poblado."))

        # ── 9. FINCA Y DATOS PROPIOS PARA USUARIO GANADERO ───────────────────
        ganadero_user = created_users['ganadero']
        farm_ganadero, _ = Farm.objects.get_or_create(
            owner=ganadero_user,
            defaults={'nombre': 'Estancia El Dorado', 'ubicacion': 'Montero, Santa Cruz'}
        )
        lot_ganadero, _ = Lot.objects.get_or_create(
            codigo='LOTE-G01',
            defaults={
                'nombre': 'Potrero Norte - El Dorado',
                'corral': 'Corral G1',
                'fecha_inicio': today - timedelta(days=45),
                'fecha_estimada_fin': today + timedelta(days=45),
                'estado': 'ACTIVO',
                'observaciones': 'Lote privado de Estancia El Dorado',
                'farm': farm_ganadero,
                'owner': ganadero_user,
            }
        )
        for idx_g in range(1, 6):
            arete_g = f"G-{idx_g:03d}"
            peso_g = round(random.uniform(270.0, 315.0), 1)
            animal_g, _ = Animal.objects.get_or_create(
                arete=arete_g,
                defaults={
                    'raza': 'Nelore',
                    'edad_meses': 19,
                    'peso_entrada': Decimal(str(peso_g)),
                    'fecha_entrada': today - timedelta(days=45),
                    'origen': 'Estancia El Dorado',
                    'precio_compra': Decimal('4650.00'),
                    'moneda': 'Bs',
                    'estado': 'ACTIVO',
                    'foto_url': CATTLE_PHOTO_URLS[idx_g % len(CATTLE_PHOTO_URLS)],
                    'lote': lot_ganadero,
                    'owner': ganadero_user,
                }
            )
            if animal_g.pesajes.count() == 0:
                Weighing.objects.create(
                    animal=animal_g,
                    fecha=today - timedelta(days=15),
                    peso_actual=Decimal(str(round(peso_g + 34.5, 2))),
                    meta_gmd=Decimal('1.100'),
                )
        self.stdout.write(self.style.SUCCESS("✓ Usuario Ganadero (ganadero / ganadero123) con finca y lote propio listo."))
        self.stdout.write(self.style.SUCCESS("🎉 ¡Base de datos sembrada exitosamente!"))
