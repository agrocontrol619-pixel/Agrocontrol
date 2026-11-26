from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsProductionStaff, is_ganadero_user
from rest_framework.response import Response
from django.db.models import Sum, Avg, OuterRef, Subquery, DecimalField, Q
from django.db.models.functions import Coalesce

from livestock.models import Animal
from lots.models import Lot
from weighing.models import Weighing
from feeding.models import FeedingRecord
from veterinary.models import Treatment
from costs.models import CostRecord

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsProductionStaff])
def executive_summary_report(request):
    """
    Retorna un reporte ejecutivo consolidado de la producción ganadera.
    """
    user = request.user
    ganadero = is_ganadero_user(user)

    animals_qs = Animal.objects.all()
    lots_qs = Lot.objects.all()
    costs_qs = CostRecord.objects.all()

    if ganadero:
        animals_qs = animals_qs.filter(Q(owner=user) | Q(lote__owner=user))
        lots_qs = lots_qs.filter(owner=user)
        costs_qs = costs_qs.filter(Q(owner=user) | Q(lote__owner=user) | Q(animal__owner=user) | Q(animal__lote__owner=user))

    total_animals = animals_qs.count()
    active_qs = animals_qs.filter(estado='ACTIVO')
    active_animals = active_qs.count()
    total_lots = lots_qs.count()

    total_expenses = costs_qs.aggregate(total=Sum('monto'))['total'] or 0.0
    latest_weighing = (
        Weighing.objects.filter(animal=OuterRef('pk'))
        .order_by('-fecha', '-id')
        .values('peso_actual')[:1]
    )
    avg_weight = active_qs.annotate(
        current_weight=Coalesce(Subquery(latest_weighing), 'peso_entrada', output_field=DecimalField())
    ).aggregate(avg=Avg('current_weight'))['avg'] or 0.0

    return Response({
        'summary': {
            'total_animals': total_animals,
            'active_animals': active_animals,
            'total_lots': total_lots,
            'avg_weight': round(float(avg_weight), 2),
            'total_expenses': round(float(total_expenses), 2),
        }
    })
