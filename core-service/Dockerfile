FROM python:3.13-slim
WORKDIR /srv
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --uid 10001 app && mkdir -p keys && chown app keys
USER app
EXPOSE 8001
HEALTHCHECK --interval=15s --timeout=4s --start-period=20s CMD python -c "import urllib.request as u; u.urlopen('http://127.0.0.1:8001/health/live', timeout=3)"
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8001"]
