# Stage 1: Build the React frontend
FROM node:20-alpine AS build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Setup Python FastAPI backend
FROM python:3.11-slim
WORKDIR /app

# Install python dependencies
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy frontend build from stage 1
COPY --from=build /app/frontend/dist ./frontend/dist

# Copy backend code
COPY backend/ ./backend/

# Expected to mount ./images via docker-compose, but we add an empty dir just in case
RUN mkdir -p /app/images

# Expose the API and UI port
EXPOSE 3005

# Set working directory to backend to run uvicorn
WORKDIR /app/backend

# Command to run uvicorn
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "3005"]
