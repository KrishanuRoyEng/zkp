# Use Python 3.11 slim image
FROM python:3.11-slim

# Install system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    build-essential \
    nodejs \
    npm \
    && rm -rf /var/lib/apt/lists/*

# Install Circom (if needed for compilation)
RUN curl -L -o /usr/local/bin/circom https://github.com/iden3/circom/releases/download/v2.1.8/circom-linux-amd64 \
    && chmod +x /usr/local/bin/circom

# Install snarkjs for verification
RUN npm install -g snarkjs

# Set working directory
WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Expose port
EXPOSE 8000

# Run the application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
