"""
WSGI config for config project.

It exposes the WSGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/6.0/howto/deployment/wsgi/
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

application = get_wsgi_application()


def _ensure_db_ready():
    """En Railway (DATABASE_URL), asegura migraciones y datos iniciales al arrancar Gunicorn."""
    if not os.getenv('DATABASE_URL'):
        return
    try:
        from django.contrib.auth import get_user_model
        from django.core.management import call_command

        call_command('migrate', interactive=False)
        User = get_user_model()
        if not User.objects.exists():
            call_command('seed_data')
    except Exception as exc:
        print(f"[WSGI_BOOTSTRAP_WARN] {exc}")


_ensure_db_ready()
