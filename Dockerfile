# Stage 1: Build React Frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Django + WhiteNoise + Gunicorn
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Install Python dependencies
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend & compiled frontend dist
COPY . /app
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

# Collect static files (including frontend/dist/assets)
RUN python manage.py collectstatic --noinput

EXPOSE 8000

# Run migrations, seed initial demo data if DB is empty, and launch Gunicorn on Railway $PORT
CMD ["sh", "-c", "python manage.py migrate --noinput && python -c \"import os, django; os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings'); django.setup(); from django.contrib.auth import get_user_model; from django.core.management import call_command; U=get_user_model(); (U.objects.count()==0) and call_command('seed_data')\" && gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000}"]
