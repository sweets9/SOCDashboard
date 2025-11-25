# Podman-compatible Containerfile (same as Dockerfile)
# Build stage
FROM node:20-alpine AS builder
LABEL maintainer="ArgusISR Contributors"
LABEL description="ArgusISR SOC Wall Dashboard Framework"

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy application code
COPY . .

# Production stage
FROM node:20-alpine

# Create non-root user
RUN addgroup -g 1001 argus && \
    adduser -u 1001 -G argus -s /bin/sh -D argus

WORKDIR /app

# Copy from builder
COPY --from=builder --chown=argus:argus /app /app

# Create necessary directories
RUN mkdir -p logs backups && \
    chown -R argus:argus logs backups

# Switch to non-root user
USER argus

# Expose ports
EXPOSE 3000 3443

# Health check
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:${ARGUS_PORT:-3000}/health', (r) => { process.exit(r.statusCode === 200 ? 0 : 1); })"

# Environment variables
ENV NODE_ENV=production \
    ARGUS_PORT=3443

# Start application
CMD ["node", "src/index.js"]
