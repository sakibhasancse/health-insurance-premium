FROM python:3.11-slim
WORKDIR /app
COPY insurance_model.pkl ./
COPY main.py ./
# RUN pip install --no-cache-dir fastapi uvicorn pydantic joblib scikit-learn pandas numpy
RUN pip install  fastapi uvicorn pydantic joblib scikit-learn pandas numpy

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
