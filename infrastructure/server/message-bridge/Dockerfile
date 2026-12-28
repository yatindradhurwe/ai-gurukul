FROM python:3.13-slim
WORKDIR /srv
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
COPY bridge.py .
RUN useradd --uid 10001 app
USER app
EXPOSE 8010
CMD ["python", "bridge.py"]
