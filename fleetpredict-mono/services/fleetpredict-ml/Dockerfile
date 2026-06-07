# FleetPredict ML - FastAPI Serving Image

# Serves the trained XGBoost model via POST /predict.
# Only includes serving dependencies (no training/EDA packages).

# Build:  docker build -t fleetpredict-ml .
# Run:    docker run -p 8000:8000 fleetpredict-ml

FROM python:3.12-slim

WORKDIR /app

# Install serving-only dependencies
COPY requirements-serve.txt .
RUN pip install --no-cache-dir -r requirements-serve.txt

# Copy source code and trained model
COPY src/ ./src/
COPY models/ ./models/

EXPOSE 8000

# Run FastAPI via uvicorn
CMD ["uvicorn", "src.api:app", "--host", "0.0.0.0", "--port", "8000"]
