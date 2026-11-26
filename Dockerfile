FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

WORKDIR /app

# Install build deps (if any) and pip requirements
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Copy project
COPY . /app

# Collect static files
RUN python manage.py collectstatic --noinput || true

# Run the web server
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000"]

