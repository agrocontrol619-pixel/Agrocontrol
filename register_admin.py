import os

apps_models = {
    'users': ['User', 'Role'],
    'lots': ['Lot'],
    'livestock': ['Animal'],
    'weighing': ['Weighing'],
    'feeding': ['Diet', 'FeedingRecord'],
    'veterinary': ['VeterinaryProduct', 'Treatment'],
    'costs': ['CostCategory', 'CostRecord'],
}

for app, models in apps_models.items():
    admin_file = f'{app}/admin.py'
    with open(admin_file, 'w') as f:
        f.write('from django.contrib import admin\n')
        models_str = ', '.join(models)
        f.write(f'from .models import {models_str}\n\n')
        for model in models:
            f.write(f'admin.site.register({model})\n')
