from django.core.management.base import BaseCommand
from django.db import transaction

from weighing.models import Weighing
from veterinary.models import Treatment, VeterinaryProduct
from feeding.models import FeedingRecord, Diet
from costs.models import CostRecord
from livestock.models import Animal, CattleOffer
from lots.models import Lot, Farm


def wipe_operational_data():
    """
    Elimina todos los registros operativos de los módulos manteniendo intactos
    los usuarios, roles y categorías de costo.
    """
    with transaction.atomic():
        counts = {
            'weighings': Weighing.objects.all().delete()[0],
            'treatments': Treatment.objects.all().delete()[0],
            'veterinary_products': VeterinaryProduct.objects.all().delete()[0],
            'feeding_records': FeedingRecord.objects.all().delete()[0],
            'diets': Diet.objects.all().delete()[0],
            'cost_records': CostRecord.objects.all().delete()[0],
            'cattle_offers': CattleOffer.objects.all().delete()[0],
            'animals': Animal.objects.all().delete()[0],
            'lots': Lot.objects.all().delete()[0],
            'farms': Farm.objects.all().delete()[0],
        }
    return counts


class Command(BaseCommand):
    help = "Vacía todos los datos operativos manteniendo usuarios, roles y categorías."

    def handle(self, *args, **options):
        counts = wipe_operational_data()
        self.stdout.write(self.style.SUCCESS(f"Datos operativos eliminados: {counts}"))

